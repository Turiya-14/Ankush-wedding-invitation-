import { content, getLang, onLang, setLang } from '../lib/i18n.js';
import { isWeddingDay, isTestClock, formatTestClock } from '../lib/time.js';
import { mapsDirectionsUrl } from '../lib/calendar.js';
import { onMusic, toggleMusic } from '../lib/audio.js';
import { icons } from '../lib/svg.js';
import { esc, $, $$, telHref, reducedMotion } from '../lib/util.js';
import { flushPending, hasPending } from '../lib/progressive.js';
import { motionReady } from '../lib/motion.js';
import { rsvpEnabled } from './rsvp.js';

const hostPhone = () => content.rsvp?.phone || content.contacts?.[0]?.phone || '';

export function renderChrome() {
  const phone = hostPhone();
  return `
  <div class="live-ribbon" role="region" data-t-attr="aria-label:ui.liveToday" hidden>
    <span class="live-dot" aria-hidden="true"></span>
    <span class="live-text" data-t="ui.liveToday"></span>
    <span class="live-actions">
      <a class="live-btn" href="${esc(content.venue.mapsUrl || mapsDirectionsUrl(content.venue.mapsQuery))}" target="_blank" rel="noopener">${icons.pin()}<span data-t="ui.directions"></span></a>
      ${phone ? `<a class="live-btn" href="${esc(telHref(phone))}">${icons.phone()}<span data-t="ui.call"></span></a>` : ''}
    </span>
  </div>

  <button class="music-btn" type="button" aria-pressed="false" hidden>
    <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 9.5h3.4L12 5.6v12.8l-4.6-3.9H4z" fill="currentColor" fill-opacity=".18"/>
      <path class="snd-on" d="M15.4 9.3a3.9 3.9 0 0 1 0 5.4M18 6.9a7.3 7.3 0 0 1 0 10.2"/>
      <path class="snd-off" d="M16 9.6l4.8 4.8M20.8 9.6L16 14.4"/>
    </svg>
  </button>

  <div class="lang-toggle" role="group" data-t-attr="aria-label:ui.language">
    <button type="button" class="lang-btn" data-lang="mr" lang="mr">मराठी</button>
    <span class="lang-sep" aria-hidden="true">|</span>
    <button type="button" class="lang-btn" data-lang="en" lang="en">EN</button>
  </div>

  <nav class="bottom-bar" inert>
    <a class="bb-item" href="#events">${icons.sparkle()}<span data-t="ui.events"></span></a>
    <a class="bb-item" href="#venue">${icons.pin()}<span data-t="ui.venue"></span></a>
    ${rsvpEnabled() ? `<a class="bb-item" href="#rsvp">${icons.envelope()}<span data-t="ui.rsvp"></span></a>` : ''}
  </nav>

  ${isTestClock ? `<p class="test-clock" role="status"></p>` : ''}`;
}

export function initChrome() {
  /* language */
  const langBtns = $$('.lang-btn');
  langBtns.forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  onLang((l) => {
    langBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  });

  /* live ribbon (wedding day) */
  const ribbon = $('.live-ribbon');
  const syncRibbon = () => {
    const live = isWeddingDay();
    if (ribbon.hidden === !live) return;
    ribbon.hidden = !live;
    document.documentElement.classList.toggle('has-ribbon', live);
  };
  syncRibbon();
  setInterval(syncRibbon, 30000);

  /* test clock badge */
  const badge = $('.test-clock');
  if (badge) {
    const paint = () => (badge.textContent = formatTestClock(getLang()));
    onLang(paint);
    setInterval(paint, 30000);
  }

  /* music on/off (corner button) */
  const music = $('.music-btn');
  let state = { available: false, playing: false };
  const paintMusic = () => {
    music.hidden = !state.available;
    music.setAttribute('aria-pressed', String(state.playing));
    music.classList.toggle('is-playing', state.playing);
    const key = state.playing ? 'pauseMusic' : 'playMusic';
    music.setAttribute('aria-label', content.ui[key][getLang()] || content.ui[key].en);
  };
  onMusic((s) => {
    state = s;
    paintMusic();
  });
  onLang(paintMusic);
  music.addEventListener('click', toggleMusic);

  /* jump links + active section highlight */
  const links = $$('.bb-item[href^="#"]');
  // The links scroll without putting #section in the address, so a reload starts at the gate.
  // Jumping ahead before every section is rendered: render them all now, then scroll once the
  // scroll motion has measured the page (its first measurement would cancel a smooth scroll).
  links.forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const target = $(a.getAttribute('href'));
      if (!target) return;
      if (!hasPending()) return jumpTo(target);
      flushPending();
      // (fallback timer in case the motion chunk cannot load, e.g. offline)
      Promise.race([motionReady(), new Promise((r) => setTimeout(r, 1500))]).then(() => jumpTo(target));
    })
  );
  const targets = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && targets.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const link = links.find((a) => a.getAttribute('href') === `#${e.target.id}`);
          if (e.isIntersecting) links.forEach((a) => a.classList.toggle('is-active', a === link));
          else link?.classList.remove('is-active');
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    targets.forEach((t) => io.observe(t));
  }
}

/**
 * Scrolls to a section, then checks that it arrived: on a slow connection, photos and fonts that
 * finish loading during a long smooth scroll can move the section or stop the scroll. It retries
 * up to twice, and gives up as soon as the guest scrolls by hand.
 */
let jumpTimer = 0;
let jumpStop = null;
function jumpTo(target) {
  const smooth = !reducedMotion();
  let tries = 0;
  const cancel = () => {
    clearTimeout(jumpTimer);
    ['wheel', 'touchstart', 'keydown'].forEach((ev) => window.removeEventListener(ev, cancel));
    window.removeEventListener('scrollend', onEnd);
    if (jumpStop === cancel) jumpStop = null;
  };
  const check = () => {
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const off = target.getBoundingClientRect().top - margin;
    if (Math.abs(off) > 8 && tries < 3) go();
    else cancel();
  };
  const onEnd = () => {
    clearTimeout(jumpTimer);
    jumpTimer = setTimeout(check, 150);
  };
  const go = () => {
    tries++;
    target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    clearTimeout(jumpTimer);
    jumpTimer = setTimeout(check, smooth ? 1600 : 120); // in case "scrollend" never comes
  };
  if (jumpStop) jumpStop(); // a new jump replaces one in progress
  jumpStop = cancel;
  ['wheel', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, cancel, { passive: true, once: true }));
  window.addEventListener('scrollend', onEnd);
  go();
}

export function showBottomBar() {
  const bar = $('.bottom-bar');
  bar.inert = false;
  bar.removeAttribute('inert');
  bar.classList.add('is-in');
  document.documentElement.classList.add('has-bar');
}

import './styles/main.css';
import { content, applyDom, onLang, syncDocumentLang } from './lib/i18n.js';
import { initMusic, playMusic } from './lib/audio.js';
import { petalShower } from './lib/petals.js';
import { archDefs } from './lib/svg.js';
import { initMotion, initReveals, refreshMotion, coverIntro, gsap } from './lib/motion.js';
import { defer, renderPending, whenAllRendered } from './lib/progressive.js';
import { $, $$ } from './lib/util.js';

import { renderGate, initGate } from './sections/gate.js';
import { renderChrome, initChrome, showBottomBar } from './sections/chrome.js';
import { renderCover, initCover } from './sections/cover.js';
import { renderInvitation, initInvitation } from './sections/invitation.js';
import { renderSaveDate, initSaveDate } from './sections/savedate.js';
import { renderCountdown, initCountdown } from './sections/countdown.js';
import { renderEvents, initEvents } from './sections/events.js';
import { renderVenue, initVenue } from './sections/venue.js';
import { renderStory, initStory } from './sections/story.js';
import { renderCard, initCard } from './sections/card.js';
import { renderRsvp, initRsvp } from './sections/rsvp.js';
import { renderBlessings, initBlessings } from './sections/blessings.js';
import { renderClosing, renderFooter } from './sections/closing.js';
import { initCalMenus } from './sections/common.js';

/* ---------- theme: content.theme -> CSS variables ---------- */
function applyTheme() {
  const root = document.documentElement.style;
  Object.entries(content.theme || {}).forEach(([k, v]) => {
    root.setProperty(`--${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}`, v);
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = content.meta?.themeColor || content.theme?.maroon;
}

/* ---------- boot ---------- */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
// QA helper: ?open skips the gate, for this load only.
const skipGate = new URLSearchParams(location.search).has('open');
// Every visit and every reload starts at the closed doors and the cover: take ?open and any
// #section out of the address, so a reload (or a copied link) shows the gate again.
{
  const url = new URL(location.href);
  if (skipGate || url.hash) {
    url.searchParams.delete('open');
    history.replaceState(null, '', url.pathname + url.search);
  }
}

applyTheme();
syncDocumentLang();

// The production build ships the gate pre-rendered in index.html (painted before this script
// runs); the dev server does not, so render it here when it is missing.
const app = document.getElementById('app');
const builtGate = document.getElementById('gate');
if (skipGate) {
  builtGate?.remove();
  document.documentElement.classList.remove('is-locked', 'is-gated');
} else {
  document.documentElement.classList.add('is-locked', 'is-gated');
  if (!builtGate) app.insertAdjacentHTML('afterbegin', renderGate());
}

app.insertAdjacentHTML(
  'beforeend',
  `
  ${archDefs()}
  ${renderChrome()}
  <div class="page">
    <main id="main" ${skipGate ? '' : 'inert'}>
      ${renderCover()}
      ${renderInvitation()}
      ${renderSaveDate()}
      ${renderCountdown()}
      ${renderEvents()}
      ${renderVenue()}
      ${renderStory()}
      ${renderCard()}
      ${renderRsvp()}
      ${renderBlessings()}
      ${renderClosing()}
    </main>
    ${renderFooter()}
  </div>`
);

// Only the cover is laid out on first load; everything below it is rendered progressively
// once the guest is inside (see lib/progressive.js). Must run before the first layout.
defer([...$$('#main > section:not(#top)'), $('.site-foot')]);

applyDom();

initMusic();
initChrome();
initCover();
initInvitation();
initSaveDate();
initCountdown();
initEvents();
initVenue();
initStory();
initCard();
initRsvp();
initBlessings();
initCalMenus();
initReveals();

// Scroll-scrubbed motion needs every section measured: start it once they are all rendered.
whenAllRendered(initMotion);

// Text lengths change with the language: re-measure scroll positions.
let firstLang = true;
onLang(() => {
  if (firstLang) return (firstLang = false);
  refreshMotion();
});

function revealPage() {
  const main = $('#main');
  main.inert = false;
  main.removeAttribute('inert');
  document.documentElement.classList.remove('is-locked');
  showBottomBar();
  refreshMotion();
  const h1 = $('#cover-names');
  h1.setAttribute('tabindex', '-1');
  h1.focus({ preventScroll: true });
  renderPending();
}

if (skipGate) {
  coverIntro(gsap.timeline());
  showBottomBar();
  if (document.readyState === 'complete') renderPending();
  else window.addEventListener('load', renderPending, { once: true });
} else {
  window.scrollTo(0, 0);
  initGate({
    onOpen: () => {
      // the page has been kept unpainted behind the closed doors
      document.documentElement.classList.remove('is-gated');
      playMusic();
      gsap.delayedCall(0.85, () => petalShower({ duration: 3400, density: 1.5 }));
    },
    onRevealed: revealPage,
    coverIntro,
  });
}

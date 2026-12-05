import { gsap } from 'gsap';
import { content, onLang, t } from '../lib/i18n.js';
import { icons } from '../lib/svg.js';
import { esc, $, $$, reducedMotion } from '../lib/util.js';
import { refreshMotion } from '../lib/motion.js';
import { sectionHead } from './common.js';

/** Vertical scroll per pixel of sideways travel (0.5: the photos glide twice as far as the page scrolls). */
const PACE = 0.5;

/**
 * Photo gallery. The section is a tall scroll runway with a sticky frame inside it; while the
 * frame is held on screen, scrolling down slides the photo strip to the left. With reduced motion
 * it is a plain swipeable row. Tapping a photo opens it full screen; there, swipe sideways (or use
 * the arrow keys) to move between photos, swipe down or tap outside to close.
 */
export function renderStory() {
  const items = content.story || [];
  if (!items.length) return '';
  const cards = items
    .map(
      (s, i) => `
      <li class="story-card">
        <button class="story-btn" type="button" data-i="${i}">
          <img src="${esc(s.photo)}" width="960" height="1200" loading="lazy" decoding="async" alt="" />
        </button>
      </li>`
    )
    .join('');
  return `
  <section class="sec story" id="story" aria-labelledby="story-title">
    <div class="story-pin">
      ${sectionHead({ id: 'story-title', title: 'ui.ourStory' })}
      <div class="story-strip reveal">
        <ul class="story-track">${cards}</ul>
      </div>
    </div>

    <dialog class="lightbox" data-t-attr="aria-label:ui.ourStory">
      <div class="lb-stage">
        <img class="lb-img" alt="" />
      </div>
      <button class="icon-btn lb-close" type="button" data-t-attr="aria-label:ui.close">${icons.close()}</button>
    </dialog>
  </section>`;
}

/**
 * Scroll-driven sideways travel of the strip.
 *
 * Where the browser supports scroll-driven animations (Chrome/Edge/Samsung Internet, Safari 26+),
 * the strip and the photos are animated by a ViewTimeline of the section: the browser moves them
 * in step with the scroll itself, on the compositor, with no JavaScript per frame and no repaint,
 * so the glide cannot fall behind the finger. The photo nearest the middle is full size, its
 * neighbours a touch smaller and softer.
 *
 * Elsewhere a scroll listener moves the strip (one transform, no per-photo effect, so nothing
 * has to be repainted while it glides).
 */
function initGlide(section) {
  const pin = $('.story-pin', section);
  const strip = $('.story-strip', section);
  const track = $('.story-track', section);
  const cards = $$('.story-card', section);
  const scrollDriven = typeof window.ViewTimeline === 'function';
  section.classList.add('is-glide');

  let travel = 0; // px the strip moves, start to end
  let runway = 0; // px of page scroll that drives it

  /* ---- scroll-driven animations ---- */
  let anims = [];
  let built = '';
  const build = (width) => {
    const centres = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
    const unit = cards.length > 1 ? centres[1] - centres[0] : width;
    const key = `${travel}|${width}|${centres.join(',')}`;
    if (key === built) return;
    built = key;
    anims.forEach((a) => a.cancel());
    anims = [];
    if (!travel) return;
    // progress 0 → 1 while the sticky frame is held: section top at the screen top → section bottom at the screen bottom
    const opts = { timeline: new ViewTimeline({ subject: section, axis: 'block' }), rangeStart: 'contain 0%', rangeEnd: 'contain 100%', fill: 'both', easing: 'linear' };
    anims.push(track.animate([{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${-travel}px,0,0)` }], opts));
    // photo i is centred at progress at[i]; its size and brightness fall off over one photo's width either side
    const u = unit / travel;
    cards.forEach((c, i) => {
      const at = (centres[i] - width / 2) / travel;
      const offsets = [...new Set([0, at - u, at, at + u, 1].map((o) => Math.min(1, Math.max(0, Math.round(o * 1e4) / 1e4))))].sort((a, b) => a - b);
      const frames = offsets.map((offset) => {
        const d = Math.min(1, Math.abs(offset - at) / u);
        return { offset, transform: `scale(${(1 - 0.07 * d).toFixed(3)})`, opacity: +(1 - 0.3 * d).toFixed(3) };
      });
      anims.push(c.animate(frames, opts));
    });
  };

  /* ---- fallback: scroll listener ---- */
  let frame = 0;
  const paint = () => {
    frame = 0;
    if (!runway) return;
    const p = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / runway));
    track.style.transform = `translate3d(${(-p * travel).toFixed(1)}px,0,0)`;
  };
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(paint);
  };

  const measure = () => {
    const width = strip.clientWidth;
    if (!width || !track.scrollWidth) return; // not rendered yet (progressive rendering)
    travel = Math.max(0, track.scrollWidth - width);
    runway = Math.round(travel * PACE);
    const height = `${pin.offsetHeight + runway}px`;
    if (section.style.height !== height) {
      section.style.height = height;
      refreshMotion(); // sections below moved: the scroll-scrubbed motion re-measures
    }
    if (scrollDriven) build(width);
    else paint();
  };
  new ResizeObserver(measure).observe(pin);
  new ResizeObserver(measure).observe(track);
  document.addEventListener('sections:rendered', measure); // a jump rendered everything at once

  // Start loading the photos just before the gallery arrives (lazy loading cannot see photos
  // waiting off to the side); without scroll-driven animations, listen to scroll only meanwhile.
  let listening = false;
  new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        $$('img', track).forEach((img) => (img.loading = 'eager'));
        if (scrollDriven) return;
        if (!listening) window.addEventListener('scroll', queue, { passive: true });
        listening = true;
        queue();
      } else if (listening) {
        window.removeEventListener('scroll', queue);
        listening = false;
      }
    },
    { rootMargin: '100% 0px' }
  ).observe(section);
}

export function initStory() {
  const section = $('#story');
  if (!section) return;
  const items = content.story;
  const btns = $$('.story-btn', section);

  if (!reducedMotion()) initGlide(section);

  /* ---------- lightbox ---------- */
  const dlg = $('.lightbox', section);
  const img = $('.lb-img', dlg);
  let idx = 0;
  let lastBtn = null;
  let alt = '';

  const show = (i, dir = 0) => {
    idx = (i + items.length) % items.length;
    img.src = items[idx].photo;
    img.alt = alt;
    if (dir && !reducedMotion()) {
      gsap.fromTo(img, { x: 46 * dir, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.35, ease: 'power2.out', overwrite: true });
    }
  };

  const open = (i, btn) => {
    lastBtn = btn;
    show(i);
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
    document.documentElement.classList.add('is-lightbox');
    if (!reducedMotion()) gsap.fromTo(dlg, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
  };
  const close = () => {
    if (typeof dlg.close === 'function') dlg.close();
    else dlg.removeAttribute('open');
  };
  dlg.addEventListener('close', () => {
    document.documentElement.classList.remove('is-lightbox');
    lastBtn?.focus({ preventScroll: true });
  });

  btns.forEach((b) => b.addEventListener('click', () => open(Number(b.dataset.i), b)));
  $('.lb-close', dlg).addEventListener('click', close);
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(idx - 1, -1);
    if (e.key === 'ArrowRight') show(idx + 1, 1);
  });
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) close();
  });

  // swipe
  const stage = $('.lb-stage', dlg);
  let sx = 0;
  let sy = 0;
  let tracking = false;
  stage.addEventListener('pointerdown', (e) => {
    tracking = true;
    sx = e.clientX;
    sy = e.clientY;
  });
  stage.addEventListener('pointerup', (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
  });
  stage.addEventListener('pointercancel', () => (tracking = false));

  // Photos carry no visible captions; screen readers hear the couple's names instead.
  onLang((l) => {
    alt = t('ui.photo', l);
    btns.forEach((b) => {
      b.setAttribute('aria-label', `${t('ui.viewPhoto', l)}: ${alt}`);
      b.querySelector('img').alt = alt;
    });
    if (dlg.open) img.alt = alt;
  });
}

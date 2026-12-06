import { gsap } from 'gsap';
import { reducedMotion } from './util.js';

// ScrollTrigger is loaded on demand (initMotion): it measures the whole page when it starts,
// which is wasted work while the gate is closed.
let refreshFn = () => {};
let markReady;
const ready = new Promise((resolve) => (markReady = resolve));

/** Re-measure scroll-driven motion (after content changed height). No-op until it has started. */
export const refreshMotion = () => refreshFn();

/**
 * Resolves once scroll motion is set up and ScrollTrigger's first full measurement (which jumps
 * the scroll position while it measures) is behind us: safe to start a smooth scroll.
 */
export const motionReady = () => ready;

/**
 * Entrance reveals and "only animate what is on screen".
 *
 * Reveals use an IntersectionObserver plus a CSS transition (transform/opacity, so they run on
 * the compositor) instead of one ScrollTrigger per element: nothing is measured up front, and
 * sections that are not rendered yet are simply observed later. The SVG ornaments with looping
 * animations (marigold garlands, diya flames) only run while they are on screen, because
 * animating inside an SVG costs a repaint every frame.
 */
export function initReveals() {
  const motion = !reducedMotion();
  document.documentElement.classList.toggle('motion-ok', motion);
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in', 'is-done'));
    document.querySelectorAll('.orn-toran, .orn-diya').forEach((el) => el.classList.add('is-live'));
    return;
  }

  const revealIO = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        revealIO.unobserve(e.target);
        const el = e.target;
        el.classList.add('is-in');
        // drop the reveal transition afterwards so the element's own transitions (hover etc.) apply
        setTimeout(() => el.classList.add('is-done'), 1300);
      }),
    { rootMargin: '0px 0px -8% 0px' }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealIO.observe(el));

  const liveIO = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting && motion)),
    { rootMargin: '60px 0px' }
  );
  document.querySelectorAll('.orn-toran, .orn-diya').forEach((el) => liveIO.observe(el));
}

/** Scroll-scrubbed motion. Needs every section laid out, so it starts once they are rendered. */
export async function initMotion() {
  const { ScrollTrigger } = await import('gsap/ScrollTrigger');
  gsap.registerPlugin(ScrollTrigger);
  // No automatic re-measure on "load": it resets the scroll position while measuring, which stops
  // a smooth jump that is under way (photos finish loading late on a real network). The safe
  // refresh below listens for "load" itself and waits for any scroll to end.
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // slow parallax on the cover photo + rotating mandala (it starts where the photo sits, so the
    // photo the opening card has just set down does not jump)
    gsap.fromTo(
      '.cover .arch-photo img',
      { yPercent: 0 },
      { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.cover', start: 'top top', end: 'bottom top', scrub: true } }
    );
    gsap.to('.cover-mandala', {
      rotate: 50,
      ease: 'none',
      scrollTrigger: { trigger: '.cover', start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.utils.toArray('.band-mandala, .rsvp-mandala').forEach((m) =>
      gsap.fromTo(m, { rotate: -25 }, { rotate: 25, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
    );

    // events: the gold line draws itself, nodes light up as it reaches them
    gsap.fromTo(
      '.tl-line',
      { scaleY: 0 },
      { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 72%', end: 'bottom 72%', scrub: 0.6 } }
    );
    gsap.utils.toArray('.tl-node').forEach((node) =>
      ScrollTrigger.create({
        trigger: node,
        start: 'top 72%',
        onEnter: () => node.classList.add('is-lit'),
        onLeaveBack: () => node.classList.remove('is-lit'),
      })
    );
  });

  mm.add('(prefers-reduced-motion: reduce)', () => {
    document.querySelectorAll('.tl-node').forEach((n) => n.classList.add('is-lit'));
  });

  // "safe" refresh: if the page is scrolling (e.g. a smooth jump from the bottom bar) it waits for
  // the scroll to end. A forced refresh resets the scroll position to measure and would cancel it.
  let t = 0;
  const refresh = () => {
    clearTimeout(t);
    t = setTimeout(() => ScrollTrigger.refresh(true), 120);
  };
  refreshFn = refresh;
  if (document.readyState !== 'complete') window.addEventListener('load', refresh, { once: true });
  document.fonts?.ready.then(refresh);
  // content that changes height later (calendar menus, scratch reveal, late fonts) shifts what follows
  const main = document.getElementById('main');
  if (main && 'ResizeObserver' in window) {
    let h = 0;
    new ResizeObserver(([entry]) => {
      const nh = Math.round(entry.contentRect.height);
      if (Math.abs(nh - h) > 1) {
        h = nh;
        refresh();
      }
    }).observe(main);
  }
  refresh();
  // ScrollTrigger runs its first full refresh on the next frame after triggers are created
  requestAnimationFrame(() => requestAnimationFrame(markReady));
}

/** Cover entrance, played as the doors open (or immediately when the gate is skipped). */
/** `skipArch`: the opening card brings the cover photo in itself, so the arch frame is left alone. */
export function coverIntro(tl, at = 0, { skipArch = false } = {}) {
  if (reducedMotion()) return;
  const intro = gsap.timeline();
  intro
    .fromTo('.cover .orn-toran', { yPercent: -70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.1, ease: 'power2.out' }, 0)
    .fromTo(skipArch ? '[data-cover]:not(.arch-frame)' : '[data-cover]', { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.95, stagger: 0.11, ease: 'power2.out' }, 0.1);
  tl.add(intro, at);
}

export { gsap };

import { gsap } from 'gsap';
import { content } from '../lib/i18n.js';
import { $, reducedMotion } from '../lib/util.js';
import { gateMarkup } from './gate-markup.js';

/** The gate is normally already in index.html (written at build time); this is the fallback. */
export function renderGate() {
  return gateMarkup(content);
}

/**
 * Wires the opening card. `onOpen` runs synchronously inside the tap (so music may start on iOS);
 * `onShowPage` when the page behind the card may be drawn; `onUnveil` as the cover starts to show;
 * `onRevealed` when the card has gone and the page is usable.
 *
 * The sequence: the card lifts off the table and flips over to the envelope on its back, the
 * flap lifts, the cover photo slides out, and the photo glides onto its place on the cover
 * while the envelope and the table fade away. Only transforms and opacity are animated.
 */
export function initGate({ onOpen, onShowPage, onUnveil, onRevealed, coverIntro }) {
  const gate = $('#gate');
  if (!gate) return;
  const btn = $('.gate-btn', gate);
  const scene = $('.gate-scene', gate);
  const shadow = $('.gcard-shadow', gate);
  const tilt = $('.gcard-tilt', gate);
  const card = $('.gcard', gate);
  const front = $('.gfront', gate);
  const back = $('.gback', gate);
  const flap = $('.env-flap', gate);
  const photo = $('.env-photo', gate);
  const envelope = ['.env-inside', '.env-pocket', '.env-flap'].map((s) => $(s, gate));
  let opened = false;

  // The photo inside the envelope is first drawn halfway through the flip: decode it now.
  $('img', photo)?.decode?.().catch(() => {});

  // GSAP takes over the resting pose from the CSS (same values, so nothing moves).
  gsap.set(tilt, { rotation: -6, rotationX: 16 });
  gsap.set(shadow, { x: 6, y: 12, rotation: -6, rotationX: 16 });
  gsap.set(flap, { transformOrigin: '50% 0%', transformPerspective: 900 });

  const finish = () => {
    gate.remove();
    onRevealed?.();
  };

  const open = () => {
    if (opened) return;
    opened = true;
    gate.classList.add('is-opening');
    onOpen?.();

    if (reducedMotion()) {
      onShowPage?.();
      gsap.to(gate, { autoAlpha: 0, duration: 0.35, onComplete: finish });
      onUnveil?.();
      coverIntro?.(gsap.timeline());
      return;
    }

    // After the flip the card is turned flat again (front hidden, back face un-rotated: it
    // looks the same) so the flap and photo move in a plain 2D layer on every browser.
    // The page behind the card is switched on here too: the table still hides it, and the card
    // is still for a moment, so drawing the cover now costs no dropped frames.
    const flatten = () => {
      gsap.set(card, { rotationY: 0 });
      back.style.transform = 'none';
      front.style.visibility = 'hidden';
      gate.classList.add('is-flat');
      onShowPage?.();
    };
    // Past 90 degrees the flap shows its inside and drops behind the photo.
    const flapSide = () => flap.classList.toggle('is-open', gsap.getProperty(flap, 'rotationX') > 90);

    // Where the photo has to go: the arch photo frame on the cover, measured just before it flies.
    const target = $('.cover .arch-frame');
    let flight = { x: 0, y: -40, scale: 1.05 };
    const measure = () => {
      if (!target) return;
      const p = photo.getBoundingClientRect();
      const t = target.getBoundingClientRect();
      const s = scene.getBoundingClientRect();
      const px = p.left + p.width / 2;
      const py = p.top + p.height / 2;
      gsap.set(scene, { transformOrigin: `${px - s.left}px ${py - s.top}px` });
      flight = { x: t.left + t.width / 2 - px, y: t.top + t.height / 2 - py, scale: t.width / p.width };
      gsap.set(target, { autoAlpha: 0 });
    };

    // With the button gone the card settles in the middle of the screen; while the flap lifts and
    // the photo rises, it moves down so the open envelope stays in view.
    const box = scene.getBoundingClientRect();
    const mid = window.innerHeight / 2 - (box.top + box.height / 2);
    const follow = mid + box.height * 0.28;

    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: finish });
    tl.to('.gate-cta', { autoAlpha: 0, y: 12, duration: 0.35, ease: 'power2.out' }, 0)
      // lift the card off the table
      .to(tilt, { rotation: 0, rotationX: 0, y: -12, scale: 1.04, duration: 0.75 }, 0)
      .to(shadow, { rotation: 0, rotationX: 0, x: 16, y: 40, scale: 0.92, opacity: 0.35, duration: 0.75 }, 0)
      // turn it over
      .to(card, { rotationY: 180, duration: 1.1 }, 0.45)
      .to(tilt, { scale: 1.1, duration: 0.55, ease: 'power1.out' }, 0.45)
      .to(tilt, { scale: 1, y: mid, duration: 0.6 }, 1.0)
      .to(shadow, { x: 6, y: 12 + mid, scale: 1, opacity: 1, duration: 0.6 }, 1.0)
      .call(flatten, null, 1.62)
      // lift the flap, then slide the photo out of the envelope
      .addLabel('flap', 1.75)
      .to(flap, { rotationX: 180, duration: 0.85, onUpdate: flapSide }, 'flap')
      .to(tilt, { y: follow, duration: 1.6 }, 'flap')
      .to(shadow, { y: 12 + follow, duration: 1.6 }, 'flap')
      .to(photo, { yPercent: -54, duration: 1.05 }, 'flap+=0.55')
      // the photo glides onto the cover as the envelope and the table fade
      .addLabel('fly', 'flap+=1.7')
      .call(measure, null, 'fly-=0.01')
      .to(scene, { x: () => flight.x, y: () => flight.y, scale: () => flight.scale, duration: 1.15, ease: 'power3.inOut' }, 'fly')
      .to(envelope, { autoAlpha: 0, duration: 0.45, ease: 'power1.in' }, 'fly+=0.1')
      .to(shadow, { autoAlpha: 0, duration: 0.35 }, 'fly')
      .to('.gate-bg', { autoAlpha: 0, duration: 0.9, ease: 'power1.inOut' }, 'fly+=0.2')
      .call(() => onUnveil?.(), null, 'fly+=0.3')
      .call(() => target && gsap.set(target, { autoAlpha: 1 }), null, 'fly+=1.15')
      .to(gate, { autoAlpha: 0, duration: 0.3, ease: 'none' }, 'fly+=1.17');
    if (coverIntro) coverIntro(tl, 'fly+=0.35', { skipArch: true });
  };

  btn.addEventListener('click', open);
  tilt.addEventListener('click', open);
  requestAnimationFrame(() => btn.focus({ preventScroll: true }));
}

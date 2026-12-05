import { gsap } from 'gsap';
import { content } from '../lib/i18n.js';
import { $, reducedMotion } from '../lib/util.js';
import { gateMarkup } from './gate-markup.js';

/** The gate is normally already in index.html (written at build time); this is the fallback. */
export function renderGate() {
  return gateMarkup(content);
}

/**
 * Wires the gate. `onOpen` runs synchronously inside the tap (so music may start on iOS);
 * `onRevealed` runs when the doors have cleared and the page is usable.
 */
export function initGate({ onOpen, onRevealed, coverIntro }) {
  const gate = $('#gate');
  if (!gate) return;
  const btn = $('.gate-btn', gate);
  const seal = $('.seal', gate);
  let opened = false;

  // The idle "breathing" of the seal, its glow and the button ring are CSS animations of
  // transform/opacity, so they run on the compositor and cost the main thread nothing.
  // They stop (class below) before GSAP takes over the same elements.
  const open = () => {
    if (opened) return;
    opened = true;
    gate.classList.add('is-opening');
    onOpen?.();

    if (reducedMotion()) {
      gsap.to(gate, {
        autoAlpha: 0,
        duration: 0.35,
        onComplete: () => {
          gate.remove();
          onRevealed?.();
        },
      });
      coverIntro?.(gsap.timeline());
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      onComplete: () => {
        gate.remove();
        onRevealed?.();
      },
    });
    tl.to([btn, '.gate-names'], { autoAlpha: 0, y: 12, duration: 0.35 })
      .to('.gate-copy', { autoAlpha: 0, y: -14, duration: 0.45 }, '<')
      .to(seal, { scale: 1.08, duration: 0.22, ease: 'power1.out' }, '<0.1')
      .to('.seal-glow', { scale: 1.5, autoAlpha: 0, duration: 0.7, ease: 'power1.out' }, '<')
      .to(seal, { y: -36, scale: 0.92, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, '+=0.05')
      .addLabel('doors', '-=0.3')
      .to('.door-l', { rotateY: -108, duration: 1.9, ease: 'power3.inOut' }, 'doors')
      .to('.door-r', { rotateY: 108, duration: 1.9, ease: 'power3.inOut' }, 'doors')
      .to('.door-shade', { opacity: 0.75, duration: 1.4, ease: 'power1.in' }, 'doors')
      .to('.gate-bg', { autoAlpha: 0, duration: 1.1, ease: 'power1.inOut' }, 'doors+=0.5')
      .to('.door', { autoAlpha: 0, duration: 0.5 }, 'doors+=1.45');
    if (coverIntro) coverIntro(tl, 'doors+=0.75');
  };

  btn.addEventListener('click', open);
  seal.addEventListener('click', open);
  requestAnimationFrame(() => btn.focus({ preventScroll: true }));
}

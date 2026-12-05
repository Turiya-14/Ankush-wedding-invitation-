import { gsap } from 'gsap';
import { diya, icons } from '../lib/svg.js';
import { petalShower, petalBurst } from '../lib/petals.js';
import { $, reducedMotion } from '../lib/util.js';
import { sectionHead } from './common.js';

export function renderBlessings() {
  return `
  <section class="sec blessings" id="blessings" aria-labelledby="bless-title">
    <div class="diya-row reveal" aria-hidden="true">${diya()}${diya()}${diya()}</div>
    ${sectionHead({ id: 'bless-title', title: 'ui.blessingsTitle', intro: 'ui.blessingsIntro' })}
    <button class="btn btn-lg btn-maroon bless-btn reveal" type="button">${icons.petal()}<span data-t="ui.showerBlessings"></span></button>
    <p class="bless-thanks" aria-live="polite"><span hidden data-t="ui.blessingsThanks"></span></p>
  </section>`;
}

export function initBlessings() {
  const btn = $('.bless-btn');
  const thanks = $('.bless-thanks span');
  let busy = false;
  btn.addEventListener('click', () => {
    const r = btn.getBoundingClientRect();
    petalBurst((r.left + r.width / 2) / innerWidth, r.top / innerHeight, 70);
    petalShower({ duration: 4200, density: 2.4 });
    thanks.hidden = false;
    if (!reducedMotion() && !busy) {
      busy = true;
      gsap.fromTo(thanks, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, delay: 0.3, onComplete: () => (busy = false) });
      gsap.fromTo(btn, { scale: 0.94 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
    }
  });
}

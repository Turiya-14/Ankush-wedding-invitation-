import confetti from 'canvas-confetti';
import { content } from './i18n.js';
import { mix, reducedMotion } from './util.js';

/**
 * Marigold + rose petal showers drawn with canvas-confetti custom shapes.
 * Colours come from content.theme. Disabled automatically for prefers-reduced-motion.
 */
let fire = null;
let shapes = null;

function setup() {
  if (fire) return fire;
  const canvas = document.createElement('canvas');
  canvas.className = 'petal-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  fire = confetti.create(canvas, { resize: true, useWorker: false, disableForReducedMotion: true });
  // The paths are drawn around (0, 0). Passing the matrix skips canvas-confetti's own bounds
  // search (about 250,000 isPointInPath calls, a visible hitch as the doors start to open).
  shapes = {
    marigold: confetti.shapeFromPath({ path: 'M0 -11 C7 -8 8 2 0 11 C-8 2 -7 -8 0 -11Z', matrix: [1, 0, 0, 1, 0, 0] }),
    rose: confetti.shapeFromPath({
      path: 'M0 9 C-11 3 -10 -8 -3.5 -9.5 C-1.4 -10 0 -8.6 0 -6.6 C0 -8.6 1.4 -10 3.5 -9.5 C10 -8 11 3 0 9Z',
      matrix: [1.15, 0, 0, 1.15, 0, 0.5],
    }),
    leaf: confetti.shapeFromPath({ path: 'M0 -10 C5 -5 5 5 0 10 C-5 5 -5 -5 0 -10Z', matrix: [1, 0, 0, 1, 0, 0] }),
  };
  return fire;
}

function palette() {
  const th = content.theme || {};
  const marigold = th.marigold || '#F29F05';
  const rose = th.rose || '#F3D9D3';
  const maroon = th.maroon || '#5A0F1E';
  return {
    marigold: [marigold, mix(marigold, '#ffffff', 0.25), mix(marigold, '#ff4d00', 0.25), mix(marigold, '#ffd23f', 0.5)],
    rose: [mix(rose, maroon, 0.25), mix(rose, '#d6336c', 0.45), mix(maroon, '#d6336c', 0.4), rose],
    leaf: [th.leaf || '#4F7A3A'],
  };
}

function drop(opts) {
  const f = setup();
  const pal = palette();
  const kind = opts.kind;
  f({
    particleCount: opts.count,
    angle: opts.angle ?? 270,
    spread: opts.spread ?? 60,
    startVelocity: opts.velocity ?? 6,
    gravity: opts.gravity ?? 0.75,
    decay: 0.94,
    drift: opts.drift ?? (Math.random() - 0.5) * 1.4,
    ticks: opts.ticks ?? 420,
    scalar: opts.scalar ?? 1.5 + Math.random() * 0.6,
    origin: opts.origin,
    shapes: [shapes[kind]],
    colors: pal[kind],
    flat: false,
    zIndex: 200,
  });
}

/** Petals falling from the top of the screen for `duration` ms. */
export function petalShower({ duration = 2600, density = 1 } = {}) {
  if (reducedMotion()) return;
  const end = Date.now() + duration;
  let frame = 0;
  (function tick() {
    frame++;
    if (frame % 3 === 0) {
      const kinds = Math.random() < 0.12 ? 'leaf' : Math.random() < 0.55 ? 'marigold' : 'rose';
      drop({
        kind: kinds,
        count: Math.max(1, Math.round(2 * density)),
        origin: { x: Math.random(), y: -0.08 },
        spread: 70,
        velocity: 4 + Math.random() * 4,
      });
    }
    if (Date.now() < end) requestAnimationFrame(tick);
  })();
}

/** A burst of petals from a point (0-1 viewport coordinates), e.g. from a button. */
export function petalBurst(x = 0.5, y = 0.6, count = 40) {
  if (reducedMotion()) return;
  ['marigold', 'rose'].forEach((kind) =>
    drop({ kind, count: Math.round(count / 2), origin: { x, y }, angle: 90, spread: 100, velocity: 28, gravity: 0.9, ticks: 300, drift: 0 })
  );
}

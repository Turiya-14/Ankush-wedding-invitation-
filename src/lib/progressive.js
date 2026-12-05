/**
 * Progressive rendering.
 *
 * Sections below the cover start with `content-visibility: hidden` (class `is-pending`), so the
 * browser skips their style, layout and paint on first load. They are switched on one per idle
 * slot once the guest is inside (after the gate opens, or right after load with `?open`), so no
 * single task has to lay out the whole page. Anything that needs every section measured (the
 * scroll-scrubbed motion) waits for `whenAllRendered`.
 */
const queue = [];
const waiters = [];
let started = false;

const idle = (fn) =>
  'requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 250 }) : setTimeout(fn, 40);

function finish() {
  while (waiters.length) waiters.shift()();
}

/** Mark elements as not rendered yet. Call before the first layout. */
export function defer(els) {
  els.forEach((el) => {
    if (!el) return;
    el.classList.add('is-pending');
    queue.push(el);
  });
}

/** Start switching sections on, one per idle period (the next one only after a frame has painted). */
export function renderPending() {
  if (started) return;
  started = true;
  const step = () => {
    const el = queue.shift();
    if (!el) return finish();
    el.classList.remove('is-pending');
    requestAnimationFrame(() => idle(step));
  };
  idle(step);
}

export const hasPending = () => queue.length > 0;

/** Render everything that is still pending right now (e.g. before jumping to a section). */
export function flushPending() {
  if (!queue.length) return;
  while (queue.length) queue.shift().classList.remove('is-pending');
  // sections that size themselves from layout (the gallery) do it now, before anyone scrolls
  document.dispatchEvent(new Event('sections:rendered'));
  finish();
}

/** Run `fn` once every deferred section is rendered. */
export function whenAllRendered(fn) {
  if (started && !queue.length) fn();
  else waiters.push(fn);
}

import { content } from './i18n.js';

/**
 * Background music. The build checks whether music.src exists (html[data-music]); if it
 * is missing, or fails to load/decode at runtime, the toggle is hidden silently.
 */
let audio = null;
let available = false;
let wantPlaying = false;
let switchedOff = false; // the guest turned it off: opening the gate must not turn it back on
const subs = new Set();

const notify = () => subs.forEach((fn) => fn({ available, playing: !!audio && !audio.paused }));

export function onMusic(fn) {
  subs.add(fn);
  fn({ available, playing: !!audio && !audio.paused });
}

export function initMusic() {
  const flagged = document.documentElement.dataset.music === 'on';
  if (!flagged || !content.music?.enabled || !content.music?.src) return notify();
  audio = new Audio();
  audio.loop = true;
  audio.preload = 'none';
  audio.src = content.music.src;
  available = true;
  const fail = () => {
    available = false;
    wantPlaying = false;
    notify();
  };
  audio.addEventListener('error', fail);
  audio.addEventListener('play', notify);
  audio.addEventListener('pause', notify);
  document.addEventListener('visibilitychange', () => {
    if (!audio || !available) return;
    if (document.hidden) audio.pause();
    else if (wantPlaying) audio.play().catch(() => {});
  });
  notify();
}

function fadeIn() {
  if (!audio) return;
  audio.volume = 0;
  const step = () => {
    if (!audio || audio.paused) return;
    audio.volume = Math.min(0.6, audio.volume + 0.03);
    if (audio.volume < 0.6) setTimeout(step, 80);
  };
  step();
}

function play() {
  wantPlaying = true;
  const p = audio.play();
  if (p && p.then) p.then(fadeIn).catch(() => {});
}

/** Starts the music when the guest opens the invitation. Must be called from that tap. */
export function playMusic() {
  if (!audio || !available || switchedOff || !audio.paused) return;
  play();
}

/** The corner on/off button. */
export function toggleMusic() {
  if (!audio || !available) return;
  if (audio.paused) {
    switchedOff = false;
    play();
  } else {
    switchedOff = true;
    wantPlaying = false;
    audio.pause();
  }
}

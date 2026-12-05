import { gsap } from 'gsap';
import { content, onLang } from '../lib/i18n.js';
import { refreshMotion } from '../lib/motion.js';
import { formatDate, formatWeekday } from '../lib/time.js';
import { mandala, monogramParts } from '../lib/svg.js';
import { petalBurst, petalShower } from '../lib/petals.js';
import { $, mix, reducedMotion } from '../lib/util.js';
import { calMenu } from './common.js';

const REVEAL_AT = 0.5;

export function renderSaveDate() {
  return `
  <section class="sec band std" id="save-the-date" aria-labelledby="std-title">
    ${mandala('band-mandala')}
    <h2 class="band-title" id="std-title" data-t="ui.saveTheDate"></h2>
    <p class="std-hint reveal" data-t="ui.scratchHint"></p>
    <div class="scratch reveal">
      <div class="scratch-under">
        <span class="su-week" data-std="weekday"></span>
        <span class="su-date" data-t="wedding.displayDate"></span>
        <span class="su-rule" aria-hidden="true"></span>
        <span class="su-muhurat" data-t="wedding.muhurat"></span>
      </div>
      <canvas class="scratch-canvas" aria-hidden="true"></canvas>
    </div>
    <button class="btn btn-ghost-light std-reveal-btn" type="button"><span data-t="ui.tapToReveal"></span></button>
    <div class="std-after" aria-live="polite">
      <div class="std-after-inner" hidden>
        <p class="std-full" data-std="full"></p>
        ${calMenu('wedding', 'cal-light')}
      </div>
    </div>
  </section>`;
}

function paintSeal(ctx, s) {
  const th = content.theme;
  const gold = th.gold;
  const light = mix(gold, '#ffffff', 0.55);
  const deep = mix(gold, '#000000', 0.4);
  const c = s / 2;
  const R = s / 2 - 2;

  ctx.clearRect(0, 0, s, s);
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= 720; i++) {
    const a = (i / 720) * Math.PI * 2;
    const r = R * (0.955 + 0.045 * Math.cos(a * 28));
    const x = c + Math.cos(a) * r;
    const y = c + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(c * 0.72, c * 0.66, R * 0.05, c, c, R);
  g.addColorStop(0, light);
  g.addColorStop(0.55, gold);
  g.addColorStop(1, deep);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();

  // guilloche rays
  ctx.strokeStyle = deep;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1;
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * R * 0.44, c + Math.sin(a) * R * 0.44);
    ctx.lineTo(c + Math.cos(a) * R * 0.72, c + Math.sin(a) * R * 0.72);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // rings
  const ring = (r, w, dash) => {
    ctx.beginPath();
    ctx.setLineDash(dash || []);
    ctx.lineWidth = w;
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.stroke();
  };
  ctx.strokeStyle = deep;
  ring(R * 0.8, 2);
  ring(R * 0.75, 1);
  ring(R * 0.86, 1.4, [2, 4]);
  ring(R * 0.42, 1.2);
  ctx.setLineDash([]);

  // inner medallion
  const ig = ctx.createRadialGradient(c * 0.85, c * 0.8, 2, c, c, R * 0.42);
  ig.addColorStop(0, light);
  ig.addColorStop(1, gold);
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.arc(c, c, R * 0.41, 0, Math.PI * 2);
  ctx.fill();

  // monogram (embossed)
  const parts = monogramParts(content.couple.monogram);
  const mono = parts.length > 1 ? `${parts[0]} & ${parts.slice(1).join(' ')}` : parts.join('');
  ctx.font = `600 ${Math.round(R * 0.3)}px Poppins, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = light;
  ctx.fillText(mono, c - 1, c + 1);
  ctx.fillStyle = th.maroon;
  ctx.globalAlpha = 0.9;
  ctx.fillText(mono, c, c + 2);
  ctx.globalAlpha = 1;

  // sheen
  const sh = ctx.createLinearGradient(0, 0, s, s);
  sh.addColorStop(0.25, 'rgba(255,255,255,0)');
  sh.addColorStop(0.42, 'rgba(255,255,255,0.32)');
  sh.addColorStop(0.55, 'rgba(255,255,255,0)');
  ctx.fillStyle = sh;
  ctx.fillRect(0, 0, s, s);
  ctx.restore();
}

export function initSaveDate() {
  const section = $('#save-the-date');
  const wrap = $('.scratch', section);
  const canvas = $('.scratch-canvas', section);
  const btn = $('.std-reveal-btn', section);
  const after = $('.std-after-inner', section);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  let size = 0;
  let dpr = 1;
  let baseline = 1;
  let revealed = false;
  let touched = false;
  let drawing = false;
  let last = null;
  let checkQueued = false;

  onLang((l) => {
    section.querySelector('[data-std="weekday"]').textContent = formatWeekday(content.wedding.dateISO, l);
    section.querySelector('[data-std="full"]').textContent = formatDate(content.wedding.dateISO, { year: true }, l);
  });

  const opaqueCount = () => {
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const step = 6;
    let n = 0;
    for (let y = 0; y < canvas.height; y += step) {
      for (let x = 0; x < canvas.width; x += step) if (data[(y * canvas.width + x) * 4 + 3] > 128) n++;
    }
    return n;
  };

  // `size` comes from the ResizeObserver below: reading it here never forces a layout
  // (the section may still be waiting to be rendered).
  function draw() {
    if (revealed || !size) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    paintSeal(ctx, size);
    baseline = Math.max(1, opaqueCount());
    touched = false;
  }

  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * size, y: ((e.clientY - r.top) / r.height) * size };
  };

  function scratch(a, b) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.17;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x + 0.01, b.y);
    ctx.stroke();
  }

  function check() {
    checkQueued = false;
    if (revealed) return;
    const cleared = 1 - opaqueCount() / baseline;
    if (cleared >= REVEAL_AT) reveal();
  }
  const queueCheck = () => {
    if (checkQueued) return;
    checkQueued = true;
    setTimeout(check, 120);
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (revealed) return;
    drawing = true;
    touched = true;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    last = pos(e);
    scratch(last, last);
    queueCheck();
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || revealed) return;
    const p = pos(e);
    scratch(last, p);
    last = p;
    queueCheck();
  });
  const end = () => {
    drawing = false;
    queueCheck();
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('lostpointercapture', end);

  function reveal() {
    if (revealed) return;
    revealed = true;
    wrap.classList.add('is-revealed');
    btn.hidden = true;
    after.hidden = false;
    const r = wrap.getBoundingClientRect();
    petalBurst((r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight, 50);
    petalShower({ duration: 1800, density: 0.8 });
    if (reducedMotion()) {
      canvas.hidden = true;
    } else {
      gsap.to(canvas, { autoAlpha: 0, scale: 1.12, duration: 0.8, ease: 'power2.out', onComplete: () => (canvas.hidden = true) });
      gsap.from('.scratch-under > *', { y: 10, autoAlpha: 0, stagger: 0.08, duration: 0.6, delay: 0.15 });
      gsap.from(after, { y: 14, autoAlpha: 0, duration: 0.6, delay: 0.35 });
    }
    requestAnimationFrame(refreshMotion);
  }

  btn.addEventListener('click', reveal);
  // Paint the seal once the card has a size (first layout) and again if that size changes.
  if ('ResizeObserver' in window) {
    new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w && Math.abs(w - size) > 2) {
        size = w;
        draw();
      }
    }).observe(wrap);
  } else {
    size = Math.round(wrap.clientWidth);
    draw();
  }
  if (document.fonts) {
    document.fonts.addEventListener?.('loadingdone', () => !touched && draw());
    document.fonts.ready.then(() => !touched && draw());
  }
}

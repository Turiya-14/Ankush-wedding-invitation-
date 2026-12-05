/**
 * Generates elegant local placeholder images from src/content.json:
 *   public/images/cover.jpg      1200 x 1500
 *   public/images/venue.jpg      1200 x 800    (only when content.venue.photo is set)
 *   public/images/story-1..N.jpg 1000 x 1250   (one per story item)
 *   public/og.jpg                1200 x 630    (share card: cover photo in an arch, names, date, venue)
 *   public/apple-touch-icon.png  180 x 180     (monogram)
 *
 * Text is converted to vector paths with opentype.js, so output is identical on any machine.
 *
 *   npm run assets               creates any MISSING file above (never overwrites your real photos)
 *   npm run assets -- og         re-creates og.jpg + apple-touch-icon.png from content.json (overwrites those two)
 *   npm run assets -- --force    re-creates every placeholder (overwrites everything listed above,
 *                                including real photos: do not use it once the couple's photos are in)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import opentype from 'opentype.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const content = JSON.parse(fs.readFileSync(path.join(root, 'src/content.json'), 'utf8'));
const onlyOg = process.argv.includes('og');
const force = process.argv.includes('--force');

/* ---------------- fonts ---------------- */
const loadFont = (rel) => {
  const buf = fs.readFileSync(path.join(root, 'node_modules/@fontsource', rel));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};
// Poppins, as on the site. Latin only: opentype.js cannot shape Devanagari, so the share card is in English.
const F = {
  light: loadFont('poppins/files/poppins-latin-300-normal.woff'),
  regular: loadFont('poppins/files/poppins-latin-400-normal.woff'),
  medium: loadFont('poppins/files/poppins-latin-500-normal.woff'),
  semibold: loadFont('poppins/files/poppins-latin-600-normal.woff'),
};
const en = (v) => (v == null ? '' : typeof v === 'object' ? v.en ?? '' : String(v));

/** Lays out text glyph-by-glyph (with kerning) and returns its width and an SVG path builder. */
function measure(font, text, size, tracking = 0) {
  const scale = size / font.unitsPerEm;
  const glyphs = [];
  let x = 0;
  let prev = null;
  for (const ch of text) {
    const g = font.charToGlyph(ch);
    if (prev) {
      let k = 0;
      try {
        k = font.getKerningValue(prev, g);
      } catch {
        k = 0;
      }
      if (Number.isFinite(k)) x += k * scale;
    }
    glyphs.push({ g, x });
    x += g.advanceWidth * scale + tracking;
    prev = g;
  }
  const width = Math.max(0, x - tracking);
  return {
    width,
    d: (ox, oy) => glyphs.map(({ g, x: gx }) => g.getPath(ox + gx, oy, size).toPathData(2)).join(''),
  };
}
function text(font, str, size, x, y, { anchor = 'middle', tracking = 0, fill = '#000', opacity = 1 } = {}) {
  const m = measure(font, str, size, tracking);
  const ox = anchor === 'middle' ? x - m.width / 2 : anchor === 'end' ? x - m.width : x;
  return `<path d="${m.d(ox, y)}" fill="${fill}" opacity="${opacity}"/>`;
}

/* ---------------- colour helpers ---------------- */
const hexToRgb = (h) => {
  const s = h.replace('#', '');
  const n = parseInt(s.length === 3 ? s.replace(/./g, (c) => c + c) : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHex = (r) => '#' + r.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => rgbToHex(hexToRgb(a).map((v, i) => v + (hexToRgb(b)[i] - v) * t));

const T = content.theme;
const C = {
  maroon: T.maroon,
  maroonDeep: mix(T.maroon, '#000000', 0.38),
  maroonLight: mix(T.maroon, T.rose, 0.18),
  gold: T.gold,
  goldLight: mix(T.gold, '#ffffff', 0.45),
  goldDeep: mix(T.gold, '#000000', 0.35),
  ivory: T.ivory,
  rose: T.rose,
  text: T.text,
};

/* ---------------- ornaments ---------------- */
const petal = (len, w) =>
  `M0 0 C${w} ${-len * 0.35} ${w} ${-len * 0.78} 0 ${-len} C${-w} ${-len * 0.78} ${-w} ${-len * 0.35} 0 0Z`;

function ring(n, r0, len, w, offset = 0) {
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<path d="${petal(len, w)}" transform="rotate(${(360 / n) * i + offset}) translate(0 ${-r0})"/>`;
  }
  return s;
}
function scallops(n, r) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = (2 * Math.PI * i) / n;
    const a1 = (2 * Math.PI * (i + 1)) / n;
    const am = (a0 + a1) / 2;
    const p0 = [Math.sin(a0) * r, -Math.cos(a0) * r];
    const p1 = [Math.sin(a1) * r, -Math.cos(a1) * r];
    const c = [Math.sin(am) * r * 1.09, -Math.cos(am) * r * 1.09];
    d += `${i === 0 ? 'M' : 'L'}${p0[0].toFixed(1)} ${p0[1].toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
  }
  return `<path d="${d}Z"/>`;
}
function dots(n, r, size) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    s += `<circle cx="${(Math.sin(a) * r).toFixed(1)}" cy="${(-Math.cos(a) * r).toFixed(1)}" r="${size}"/>`;
  }
  return s;
}
function mandala(cx, cy, R, color, opacity = 1, sw = 2) {
  return `<g transform="translate(${cx} ${cy})" fill="none" stroke="${color}" stroke-width="${sw}" opacity="${opacity}">
    ${[0.1, 0.2, 0.215, 0.44, 0.62, 0.635, 0.84, 1].map((f) => `<circle r="${R * f}"/>`).join('')}
    ${ring(8, R * 0.215, R * 0.225, R * 0.085)}
    ${ring(8, R * 0.215, R * 0.16, R * 0.05, 22.5)}
    ${ring(16, R * 0.44, R * 0.18, R * 0.055)}
    ${ring(24, R * 0.635, R * 0.2, R * 0.04)}
    ${scallops(36, R * 0.92)}
    <g fill="${color}" stroke="none">${dots(16, R * 0.53, R * 0.008 + 1)}${dots(48, R * 0.97, R * 0.006 + 1)}</g>
    ${ring(8, R * 0.1, R * 0.1, R * 0.04)}
  </g>`;
}
const archPath = (x, y, w, h) => {
  const p = (fx, fy) => `${(x + fx * w).toFixed(1)} ${(y + fy * h).toFixed(1)}`;
  return `M${p(0, 1)} V${(y + 0.38 * h).toFixed(1)} C${p(0, 0.22)} ${p(0.18, 0.14)} ${p(0.32, 0.1)} C${p(0.42, 0.07)} ${p(0.48, 0.04)} ${p(0.5, 0)} C${p(0.52, 0.04)} ${p(0.58, 0.07)} ${p(0.68, 0.1)} C${p(0.82, 0.14)} ${p(1, 0.22)} ${p(1, 0.38)} V${(y + h).toFixed(1)} Z`;
};
const diamondPattern = (id, color, opacity, size = 36) => `
  <pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
    <path d="M${size / 2} 2 L${size - 2} ${size / 2} L${size / 2} ${size - 2} L2 ${size / 2}Z" fill="none" stroke="${color}" stroke-width="1" opacity="${opacity}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="1.6" fill="${color}" opacity="${opacity}"/>
  </pattern>`;
const cornerFiligree = (color) => `
  <g fill="none" stroke="${color}" stroke-width="2">
    <path d="M0 70 V18 C0 8 8 0 18 0 H70"/>
    <path d="M10 70 V26 C10 17 17 10 26 10 H70" stroke-width="1"/>
    <path d="M18 18 C30 18 38 26 38 38 C26 38 18 30 18 18Z" fill="${color}" stroke="none"/>
    <circle cx="46" cy="10" r="2.5" fill="${color}" stroke="none"/><circle cx="10" cy="46" r="2.5" fill="${color}" stroke="none"/>
  </g>`;
const corners = (w, h, inset, color, scale = 1) =>
  [
    `translate(${inset} ${inset}) scale(${scale})`,
    `translate(${w - inset} ${inset}) scale(${-scale} ${scale})`,
    `translate(${inset} ${h - inset}) scale(${scale} ${-scale})`,
    `translate(${w - inset} ${h - inset}) scale(${-scale})`,
  ]
    .map((t) => `<g transform="${t}">${cornerFiligree(color)}</g>`)
    .join('');

/* ---------------- writers ---------------- */
const outImages = path.join(root, 'public/images');
fs.mkdirSync(outImages, { recursive: true });

async function writeJpg(svg, file, overwrite = force) {
  if (!overwrite && fs.existsSync(file)) {
    console.log(`  · kept ${path.relative(root, file)} (exists; use --force to replace)`);
    return;
  }
  await sharp(Buffer.from(svg)).jpeg({ quality: 80, mozjpeg: true, progressive: true }).toFile(file);
  const kb = (fs.statSync(file).size / 1024).toFixed(0);
  console.log(`  ✓ ${path.relative(root, file)}  (${kb} KB)`);
}

/* ---------------- cover ---------------- */
function coverSvg() {
  const W = 1200, H = 1500;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.maroonLight}"/><stop offset="1" stop-color="${C.maroonDeep}"/></linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.42" r="0.6"><stop offset="0" stop-color="${C.gold}" stop-opacity="0.28"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
    ${diamondPattern('pat', C.gold, 0.12)}
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#pat)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  ${mandala(600, 640, 470, C.gold, 0.42, 2.2)}
  <path d="${archPath(80, 70, 1040, 1360)}" fill="none" stroke="${C.gold}" stroke-width="4" opacity="0.8"/>
  <path d="${archPath(104, 100, 992, 1306)}" fill="none" stroke="${C.gold}" stroke-width="1.5" opacity="0.6"/>
  <rect x="300" y="1150" width="600" height="150" rx="75" fill="${C.maroonDeep}" opacity="0.55"/>
  ${text(F.medium, 'COUPLE PHOTO', 70, 600, 1232, { tracking: 9, fill: C.goldLight })}
  ${text(F.regular, '1200 × 1500 px · portrait', 34, 600, 1278, { fill: C.ivory, opacity: 0.8 })}
</svg>`;
}

/* ---------------- venue ---------------- */
function venueSvg() {
  const W = 1200, H = 800;
  const dome = (cx, base, w, h) =>
    `M${cx - w / 2} ${base} C${cx - w / 2} ${base - h * 0.55} ${cx - w * 0.1} ${base - h * 0.7} ${cx} ${base - h} C${cx + w * 0.1} ${base - h * 0.7} ${cx + w / 2} ${base - h * 0.55} ${cx + w / 2} ${base}Z`;
  const arches = (x0, y, n, w, h) =>
    Array.from({ length: n }, (_, i) => `<path d="${archPath(x0 + i * (w + 18), y, w, h)}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ivory}"/><stop offset="1" stop-color="${C.rose}"/></linearGradient>
    <radialGradient id="sun" cx="0.5" cy="0.36" r="0.4"><stop offset="0" stop-color="${C.gold}" stop-opacity="0.35"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
    ${diamondPattern('pat', C.gold, 0.18, 40)}
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#pat)"/>
  <rect width="${W}" height="${H}" fill="url(#sun)"/>
  <g fill="none" stroke="${C.maroon}" stroke-width="3" opacity="0.5" stroke-linejoin="round">
    <path d="M140 560 H1060"/>
    <rect x="360" y="380" width="480" height="180"/>
    <path d="${dome(600, 380, 220, 200)}" fill="${C.gold}" fill-opacity="0.25"/>
    <path d="M600 180 V150"/><circle cx="600" cy="144" r="6"/>
    <rect x="200" y="430" width="160" height="130"/><rect x="840" y="430" width="160" height="130"/>
    <path d="${dome(280, 430, 110, 100)}" fill="${C.gold}" fill-opacity="0.2"/><path d="${dome(920, 430, 110, 100)}" fill="${C.gold}" fill-opacity="0.2"/>
    <path d="M280 330 V315"/><path d="M920 330 V315"/>
    <rect x="352" y="370" width="496" height="14"/>
    ${arches(392, 420, 6, 58, 120)}
    ${arches(214, 466, 2, 58, 82)}${arches(854, 466, 2, 58, 82)}
    <path d="M150 560 V520 H200 M1000 520 H1050 V560"/>
  </g>
  ${corners(W, H, 30, C.gold, 1.2)}
  ${text(F.medium, 'VENUE PHOTO', 62, 600, 670, { tracking: 9, fill: C.maroon })}
  ${text(F.regular, '1200 × 800 px · landscape', 32, 600, 716, { fill: C.text, opacity: 0.8 })}
</svg>`;
}

/* ---------------- story ---------------- */
function storySvg(i) {
  const W = 1000, H = 1250;
  const palettes = [
    { a: C.rose, b: C.ivory, line: C.maroon, label: C.maroon, sub: C.text },
    { a: C.ivory, b: mix(C.gold, C.ivory, 0.6), line: C.goldDeep, label: C.maroonDeep, sub: C.text },
    { a: C.maroonLight, b: C.maroonDeep, line: C.gold, label: C.goldLight, sub: C.ivory },
    { a: mix(C.gold, C.ivory, 0.45), b: mix(C.gold, C.maroon, 0.25), line: C.maroonDeep, label: C.maroonDeep, sub: C.maroonDeep },
  ];
  const p = palettes[i % palettes.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></linearGradient>
    ${diamondPattern('pat', p.line, 0.12, 44)}
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#pat)"/>
  ${mandala(0, 0, 360, p.line, 0.3, 2)}
  ${mandala(W, H, 360, p.line, 0.3, 2)}
  ${mandala(500, 560, 250, p.line, 0.5, 2)}
  <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="${p.line}" stroke-width="2" opacity="0.55"/>
  ${text(F.medium, `STORY ${i + 1}`, 76, 500, 960, { tracking: 10, fill: p.label })}
  ${text(F.regular, '1000 × 1250 px · portrait', 34, 500, 1010, { fill: p.sub, opacity: 0.85 })}
</svg>`;
}

/* ---------------- og share card ---------------- */
function monogramLetters() {
  return String(content.couple.monogram || '').trim().split(/\s+/).filter(Boolean);
}
function monogramSvg(cx, cy, size, fill) {
  const parts = monogramLetters();
  if (parts.length < 2) return text(F.semibold, parts.join(''), size, cx, cy + size * 0.36, { fill });
  const a = measure(F.semibold, parts[0], size);
  const amp = measure(F.light, '&', size * 0.5);
  const b = measure(F.semibold, parts[1], size);
  const gap = size * 0.12;
  const total = a.width + gap + amp.width + gap + b.width;
  const x0 = cx - total / 2;
  const base = cy + size * 0.36;
  return `<path d="${a.d(x0, base)}" fill="${fill}"/>
    <path d="${amp.d(x0 + a.width + gap, base - size * 0.04)}" fill="${fill}" opacity="0.8"/>
    <path d="${b.d(x0 + a.width + gap + amp.width + gap, base)}" fill="${fill}"/>`;
}
const OG = { W: 1200, H: 630, photo: { x: 96, y: 62, w: 404, h: 506 } };

/** Share card: the cover photo in an arch on the left (when there is one), names and date on the right. */
function ogSvg(withPhoto) {
  const { W, H, photo: ph } = OG;
  const groom = en(content.couple.groom);
  const bride = en(content.couple.bride);
  const cx = withPhoto ? 845 : W / 2;
  const fit = (str, font, size, max) => Math.min(size, (size * max) / Math.max(1, measure(font, str, size).width));
  const nameSize = Math.min(fit(groom, F.semibold, 78, 560), fit(bride, F.semibold, 78, 560));
  const venue = [en(content.venue?.name), en(content.couple.city)].filter(Boolean).join(' · ');
  const label = en(content.invitation?.heading).toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bg" cx="0.7" cy="0.4" r="0.9"><stop offset="0" stop-color="${C.maroonLight}"/><stop offset="1" stop-color="${C.maroonDeep}"/></radialGradient>
    ${diamondPattern('pat', C.gold, 0.08, 34)}
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#pat)"/>
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="${C.gold}" stroke-width="2" opacity="0.7"/>
  ${withPhoto ? `<path d="${archPath(ph.x - 10, ph.y - 12, ph.w + 20, ph.h + 22)}" fill="${C.gold}"/>` : ''}
  ${label ? text(F.medium, label, 24, cx, withPhoto ? 168 : 150, { tracking: 7, fill: C.goldLight }) : ''}
  ${text(F.semibold, groom, nameSize, cx, withPhoto ? 268 : 252, { fill: C.ivory })}
  ${text(F.light, '&', 44, cx, withPhoto ? 330 : 316, { fill: C.goldLight })}
  ${text(F.semibold, bride, nameSize, cx, withPhoto ? 418 : 404, { fill: C.ivory })}
  <path d="M${cx - 70} ${withPhoto ? 452 : 438} H${cx + 70}" stroke="${C.gold}" stroke-width="2"/>
  ${text(F.medium, en(content.wedding.displayDate), 38, cx, withPhoto ? 506 : 492, { tracking: 3, fill: C.goldLight })}
  ${venue ? text(F.regular, venue, 24, cx, withPhoto ? 548 : 534, { fill: C.ivory, opacity: 0.85 }) : ''}
</svg>`;
}

async function writeOg(file) {
  const coverFile = path.join(root, 'public', String(content.images?.cover || '').replace(/^\/+/, ''));
  const withPhoto = !!content.images?.cover && fs.existsSync(coverFile);
  let img = sharp(Buffer.from(ogSvg(withPhoto)));
  if (withPhoto) {
    const { x, y, w, h } = OG.photo;
    const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><path d="${archPath(0, 0, w, h)}" fill="#fff"/></svg>`);
    const photo = await sharp(coverFile).resize(w, h, { fit: 'cover', position: 'north' }).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
    img = sharp(await img.png().toBuffer()).composite([{ input: photo, left: x, top: y }]);
  }
  await img.jpeg({ quality: 82, mozjpeg: true, progressive: true }).toFile(file);
  console.log(`  ✓ ${path.relative(root, file)}  (${(fs.statSync(file).size / 1024).toFixed(0)} KB${withPhoto ? ', with the cover photo' : ''})`);
}

function touchIconSvg() {
  const S = 180;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
  <rect width="${S}" height="${S}" fill="${C.maroon}"/>
  <circle cx="90" cy="90" r="74" fill="none" stroke="${C.gold}" stroke-width="3"/>
  <circle cx="90" cy="90" r="66" fill="none" stroke="${C.gold}" stroke-width="1.2" stroke-dasharray="2 4"/>
  ${monogramSvg(90, 90, 56, C.goldLight)}
</svg>`;
}

/* ---------------- run ---------------- */
console.log('Generating placeholder assets from src/content.json …');
if (!onlyOg) {
  await writeJpg(coverSvg(), path.join(outImages, 'cover.jpg'));
  if (content.venue?.photo) await writeJpg(venueSvg(), path.join(root, 'public', content.venue.photo.replace(/^\/+/, '')));
  const storyCount = Math.max(1, (content.story || []).length);
  for (let i = 0; i < storyCount; i++) await writeJpg(storySvg(i), path.join(outImages, `story-${i + 1}.jpg`));
}
const ogFile = path.join(root, 'public/og.jpg');
if (force || onlyOg || !fs.existsSync(ogFile)) await writeOg(ogFile);
else console.log('  · kept public/og.jpg (exists; use og or --force to replace)');
const icon = path.join(root, 'public/apple-touch-icon.png');
if (force || onlyOg || !fs.existsSync(icon)) {
  await sharp(Buffer.from(touchIconSvg())).png({ compressionLevel: 9 }).toFile(icon);
  console.log('  ✓ public/apple-touch-icon.png');
} else console.log('  · kept public/apple-touch-icon.png (exists; use og or --force to replace)');
console.log('Done.');

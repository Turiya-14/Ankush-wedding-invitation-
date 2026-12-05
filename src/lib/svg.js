/**
 * Inline SVG ornaments and icons. Colours come from CSS variables (set from content.theme),
 * so every ornament follows the theme automatically.
 */
const A = 'aria-hidden="true" focusable="false"';

/* ------------------------------------------------------------------ */
/* small helpers                                                        */
/* ------------------------------------------------------------------ */
const petalD = (len, w) =>
  `M0 0 C${w} ${-len * 0.35} ${w} ${-len * 0.78} 0 ${-len} C${-w} ${-len * 0.78} ${-w} ${-len * 0.35} 0 0Z`;

const petalRing = (cx, cy, n, r0, len, w, offset = 0) =>
  Array.from(
    { length: n },
    (_, i) => `<path d="${petalD(len, w)}" transform="translate(${cx} ${cy}) rotate(${(360 / n) * i + offset}) translate(0 ${-r0})"/>`
  ).join('');

const dotRing = (cx, cy, n, r, size) =>
  Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return `<circle cx="${(cx + Math.sin(a) * r).toFixed(1)}" cy="${(cy - Math.cos(a) * r).toFixed(1)}" r="${size}"/>`;
  }).join('');

export const monogramParts = (mono) => String(mono || '').trim().split(/\s+/).filter(Boolean);

/* ------------------------------------------------------------------ */
/* ornaments                                                            */
/* ------------------------------------------------------------------ */
export const divider = (cls = '') => `
<svg class="orn-divider ${cls}" viewBox="0 0 240 24" ${A}>
  <g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
    <path d="M14 12 H94"/><path d="M146 12 H226"/>
    <path d="M40 12 C52 4 64 4 76 12 C64 20 52 20 40 12Z" opacity=".55"/>
    <path d="M164 12 C176 4 188 4 200 12 C188 20 176 20 164 12Z" opacity=".55"/>
  </g>
  <g fill="currentColor">
    <circle cx="9" cy="12" r="2"/><circle cx="231" cy="12" r="2"/>
    <path d="M120 2 C126 8 126 15 120 22 C114 15 114 8 120 2Z"/>
    <path d="M118 22 C108 21 101 15 99 8 C108 9 115 14 118 22Z" opacity=".75"/>
    <path d="M122 22 C132 21 139 15 141 8 C132 9 125 14 122 22Z" opacity=".75"/>
    <path d="M97 12 L101 8 L105 12 L101 16Z"/><path d="M135 12 L139 8 L143 12 L139 16Z"/>
  </g>
</svg>`;

export const corner = (pos) => `
<svg class="orn-corner ${pos}" viewBox="0 0 64 64" ${A}>
  <g fill="none" stroke="currentColor" stroke-linecap="round">
    <path d="M2 62 V16 C2 8 8 2 16 2 H62" stroke-width="1.6"/>
    <path d="M9 62 V22 C9 15 15 9 22 9 H62" stroke-width=".8"/>
    <path d="M9 40 C18 40 22 33 20 27" stroke-width=".9"/><path d="M40 9 C40 18 33 22 27 20" stroke-width=".9"/>
  </g>
  <g fill="currentColor">
    <path d="M17 17 C28 17 35 24 35 35 C24 35 17 28 17 17Z"/>
    <circle cx="46" cy="9" r="2"/><circle cx="9" cy="46" r="2"/><circle cx="54" cy="9" r="1.2"/><circle cx="9" cy="54" r="1.2"/>
  </g>
</svg>`;

export const corners = () => ['tl', 'tr', 'bl', 'br'].map(corner).join('');

export const kalash = () => `
<svg class="orn-kalash" viewBox="0 0 80 100" ${A}>
  <g class="k-leaf">
    <path d="M40 36 C30 31 18 31 8 38 C19 41 31 40 40 36Z"/>
    <path d="M40 36 C50 31 62 31 72 38 C61 41 49 40 40 36Z"/>
    <path d="M40 34 C33 25 24 20 14 20 C20 29 30 33 40 34Z"/>
    <path d="M40 34 C47 25 56 20 66 20 C60 29 50 33 40 34Z"/>
  </g>
  <g class="k-rib" fill="none" stroke-width=".8">
    <path d="M38 36 C30 35 20 36 12 38"/><path d="M42 36 C50 35 60 36 68 38"/>
  </g>
  <ellipse class="k-coco" cx="40" cy="23" rx="9.5" ry="12.5"/>
  <path class="k-coco-line" d="M34 14 C37 22 37 28 35 34 M46 14 C43 22 43 28 45 34" fill="none" stroke-width=".8"/>
  <rect class="k-pot" x="26" y="34" width="28" height="6" rx="3"/>
  <path class="k-pot" d="M31 40 C31 45 29 47 26 49 C13 55 11 73 21 83 C28 89 52 89 59 83 C69 73 67 55 54 49 C51 47 49 45 49 40Z"/>
  <path class="k-band" d="M17 60 C30 65 50 65 63 60" fill="none" stroke-width="1.4"/>
  <path class="k-band" d="M19 72 C31 76 49 76 61 72" fill="none" stroke-width="1"/>
  <circle class="k-dot" cx="40" cy="67" r="4"/>
  <circle class="k-dot" cx="29" cy="66" r="1.6"/><circle class="k-dot" cx="51" cy="66" r="1.6"/>
  <path class="k-pot" d="M29 86 L25 95 H55 L51 86Z"/>
  <path class="k-hl" d="M24 58 C22 64 22 70 25 76" fill="none" stroke-width="2" stroke-linecap="round"/>
</svg>`;

export const diya = () => `
<svg class="orn-diya" viewBox="0 0 90 72" ${A}>
  <g class="d-flame-g">
    <path class="d-glow" d="M45 2 C58 18 60 28 54 36 C50 41 40 41 36 36 C30 28 32 18 45 2Z"/>
    <path class="d-flame" d="M45 8 C52 19 54 26 50 32 C48 35 42 35 40 32 C36 26 38 19 45 8Z"/>
    <path class="d-core" d="M45 19 C48 24 48 28 46.5 30.5 C45.8 31.5 44.2 31.5 43.5 30.5 C42 28 42 24 45 19Z"/>
  </g>
  <path class="d-wick" d="M45 33 V39" stroke-width="2" stroke-linecap="round"/>
  <path class="d-body" d="M6 38 H84 C82 52 66 60 45 60 C24 60 8 52 6 38Z"/>
  <path class="d-rim" d="M6 38 H84" stroke-width="2" stroke-linecap="round"/>
  <path class="d-rim" d="M16 46 C30 52 60 52 74 46" fill="none" stroke-width="1"/>
  <g class="d-dot"><circle cx="30" cy="51" r="1.6"/><circle cx="45" cy="53" r="1.8"/><circle cx="60" cy="51" r="1.6"/></g>
  <path class="d-body" d="M33 60 H57 L61 68 H29Z"/>
</svg>`;

/** Marigold garland with hanging strands and mango leaves. */
export function toran() {
  const W = 520;
  const unit = 52;
  let rope = 'M0 7';
  for (let x = 0; x < W; x += unit) rope += ` Q${x + unit / 2} 21 ${x + unit} 7`;
  let strands = '';
  let leaves = '';
  for (let i = 0; i <= W / unit; i++) {
    const x = i * unit;
    const n = i % 2 === 0 ? 3 : 2;
    let flowers = '';
    for (let k = 0; k < n; k++) {
      const y = 15 + k * 12.5;
      const r = 6.6 - k * 0.5;
      const alt = (i + k) % 2 ? ' alt' : '';
      flowers += `<g transform="translate(${x} ${y})"><circle class="mg${alt}" r="${r}"/><circle class="mg-ruffle" r="${r - 0.6}"/><circle class="mg-c" r="${r * 0.32}"/></g>`;
    }
    const end = 15 + (n - 1) * 12.5 + 7;
    strands += `<g class="tor-strand" style="--i:${i % 5}"><path class="tor-string" d="M${x} 6 V${end}"/>${flowers}<path class="tor-bell" d="M${x - 3} ${end} H${x + 3} L${x + 1.5} ${end + 6} H${x - 1.5}Z"/></g>`;
    if (i < W / unit) {
      const lx = x + unit / 2;
      leaves += `<g class="tor-leaf" transform="translate(${lx} 13)"><path d="M0 0 C6 6 6 15 0 22 C-6 15 -6 6 0 0Z"/><path class="tor-rib" d="M0 2 V20"/></g>`;
    }
  }
  return `<svg class="orn-toran" viewBox="0 0 ${W} 66" preserveAspectRatio="xMidYMin slice" ${A}>
    ${leaves}<path class="tor-rope" d="${rope}"/>${strands}</svg>`;
}

/** Small decorative mandala (used on headers / medallions). */
export function mandala(cls = '') {
  return `<svg class="orn-mandala ${cls}" viewBox="0 0 200 200" ${A}>
    <g fill="none" stroke="currentColor" stroke-width="1">
      <circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="88"/><circle cx="100" cy="100" r="62"/><circle cx="100" cy="100" r="30"/>
      ${petalRing(100, 100, 12, 30, 32, 11)}
      ${petalRing(100, 100, 24, 62, 24, 6)}
    </g>
    <g fill="currentColor">${dotRing(100, 100, 36, 92, 1.4)}${dotRing(100, 100, 12, 46, 1.6)}<circle cx="100" cy="100" r="8"/></g>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* gate: carved palace door + wax seal                                   */
/* ------------------------------------------------------------------ */
export function gateDefs() {
  return `<svg class="svg-defs" width="0" height="0" ${A}>
    <defs>
      <linearGradient id="gWood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" style="stop-color:var(--wood-dark)"/><stop offset=".55" style="stop-color:var(--wood)"/><stop offset="1" style="stop-color:var(--wood-dark)"/>
      </linearGradient>
      <linearGradient id="gGoldLine" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color:var(--gold-light)"/><stop offset=".5" style="stop-color:var(--gold)"/><stop offset="1" style="stop-color:var(--gold-light)"/>
      </linearGradient>
      <radialGradient id="gStud" cx=".35" cy=".35" r=".7">
        <stop offset="0" style="stop-color:var(--gold-light)"/><stop offset=".6" style="stop-color:var(--gold)"/><stop offset="1" style="stop-color:var(--gold-deep)"/>
      </radialGradient>
      <radialGradient id="gWax" cx=".4" cy=".35" r=".75">
        <stop offset="0" style="stop-color:var(--wax-light)"/><stop offset=".55" style="stop-color:var(--maroon)"/><stop offset="1" style="stop-color:var(--maroon-deep)"/>
      </radialGradient>
      <pattern id="pGrain" width="9" height="1000" patternUnits="userSpaceOnUse">
        <path d="M2 0 V1000" style="stroke:var(--wood-dark)" stroke-width=".8" opacity=".55"/>
        <path d="M6.5 0 C7 300 5.5 600 6.5 1000" style="stroke:var(--wood-light)" stroke-width=".5" opacity=".35"/>
      </pattern>
      <pattern id="pJaali" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M12 1 L23 12 L12 23 L1 12Z" fill="none" style="stroke:var(--gold)" stroke-width="1"/>
        <circle cx="12" cy="12" r="2.2" style="fill:var(--gold)"/>
      </pattern>
    </defs>
  </svg>`;
}

export function doorSvg() {
  const studs = [];
  for (let x = 38; x <= 198; x += 20) studs.push([x, 316], [x, 686]);
  for (let y = 60; y <= 940; y += 44) studs.push([227, y]);
  return `<svg class="door-svg" viewBox="0 0 240 1000" preserveAspectRatio="xMaxYMid slice" ${A}>
    <rect width="240" height="1000" fill="url(#gWood)"/>
    <rect width="240" height="1000" fill="url(#pGrain)"/>
    <g fill="none" stroke="url(#gGoldLine)" stroke-linejoin="round">
      <rect x="10" y="12" width="222" height="976" stroke-width="3"/>
      <rect x="19" y="21" width="204" height="958" stroke-width="1"/>
      <path d="M34 296 V180 C34 128 78 100 118 60 C158 100 202 128 202 180 V296Z" stroke-width="2.4"/>
      <path d="M45 284 V184 C45 138 84 112 118 78 C152 112 191 138 191 184 V284Z" stroke-width="1"/>
      <circle cx="118" cy="200" r="36" stroke-width="1.6"/><circle cx="118" cy="200" r="26" stroke-width="1"/>
      ${petalRing(118, 200, 12, 10, 15, 5.5)}
      <rect x="34" y="330" width="168" height="340" stroke-width="2.4"/>
      <rect x="45" y="341" width="146" height="318" stroke-width="1"/>
      <circle cx="118" cy="500" r="60" stroke-width="1.8"/><circle cx="118" cy="500" r="50" stroke-width="1"/>
      ${petalRing(118, 500, 16, 17, 31, 7.5)}
      ${petalRing(118, 500, 28, 50, 8, 2.6)}
      <path d="M45 341 L78 374 M191 341 L158 374 M45 659 L78 626 M191 659 L158 626" stroke-width="1"/>
      <rect x="34" y="704" width="168" height="250" stroke-width="2.4"/>
    </g>
    <rect x="45" y="716" width="146" height="226" fill="url(#pJaali)" opacity=".55"/>
    <rect x="45" y="716" width="146" height="226" fill="none" stroke="url(#gGoldLine)" stroke-width="1"/>
    <g fill="url(#gGoldLine)"><circle cx="118" cy="500" r="10"/><circle cx="118" cy="200" r="5"/></g>
    <g fill="url(#gStud)">${studs.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.4"/>`).join('')}</g>
    <rect x="234" y="0" width="6" height="1000" fill="url(#gGoldLine)" opacity=".9"/>
    <g fill="none" stroke="url(#gGoldLine)"><circle cx="204" cy="652" r="14" stroke-width="3"/></g>
    <circle cx="204" cy="637" r="5" fill="url(#gStud)"/>
  </svg>`;
}

function waxBlob() {
  const pts = [];
  const n = 36;
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    const r = 90 + 3.2 * Math.sin(a * 5 + 1) + 2.4 * Math.cos(a * 9) + 1.6 * Math.sin(a * 13 + 2);
    pts.push([100 + Math.cos(a) * r, 100 + Math.sin(a) * r]);
  }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p1 = pts[(i + 1) % n];
    const mid = [(pts[i][0] + p1[0]) / 2, (pts[i][1] + p1[1]) / 2];
    d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mid[0].toFixed(1)} ${mid[1].toFixed(1)}`;
  }
  return d + 'Z';
}

/** The wax seal on the gate: one piece (it lifts away whole when the doors open). */
export function sealSvg(mono) {
  const parts = monogramParts(mono);
  const monoText =
    parts.length > 1
      ? `<tspan>${parts[0]}</tspan><tspan class="seal-dot" dx="4">&amp;</tspan><tspan dx="4">${parts.slice(1).join(' ')}</tspan>`
      : parts.join('');
  return `<svg class="seal-disc" viewBox="0 0 200 200" ${A}>
    <path d="${waxBlob()}" fill="url(#gWax)"/>
    <circle cx="100" cy="100" r="70" fill="none" class="seal-ring" stroke-width="3"/>
    <circle cx="100" cy="100" r="62" fill="none" class="seal-ring" stroke-width="1.2" stroke-dasharray="2 4"/>
    <g class="seal-ring-fill">${dotRing(100, 100, 24, 80, 1.6)}</g>
    <text x="100" y="100" class="seal-mono" text-anchor="middle" dominant-baseline="central">${monoText}</text>
    <ellipse cx="70" cy="58" rx="24" ry="11" transform="rotate(-35 70 58)" class="seal-shine"/>
  </svg>`;
}

/** Pointed Mughal arch, used as clip-path: url(#archClip) on photo frames. */
export const archDefs = () => `
<svg class="svg-defs" width="0" height="0" ${A}>
  <defs>
    <clipPath id="archClip" clipPathUnits="objectBoundingBox">
      <path d="M0 1 V0.36 C0 0.21 0.18 0.135 0.32 0.095 C0.42 0.066 0.48 0.036 0.5 0 C0.52 0.036 0.58 0.066 0.68 0.095 C0.82 0.135 1 0.21 1 0.36 V1Z"/>
    </clipPath>
  </defs>
</svg>`;

export const archOutline = () => `
<svg class="arch-outline" viewBox="0 0 100 125" preserveAspectRatio="none" ${A}>
  <path d="M0 125 V45 C0 26.25 18 16.9 32 11.9 C42 8.25 48 4.5 50 0 C52 4.5 58 8.25 68 11.9 C82 16.9 100 26.25 100 45 V125" vector-effect="non-scaling-stroke"/>
</svg>`;

/* ------------------------------------------------------------------ */
/* UI icons (24px grid, stroke)                                          */
/* ------------------------------------------------------------------ */
const icon = (body, cls = '') =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ${A}>${body}</svg>`;

export const icons = {
  pin: () => icon('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/>'),
  calendar: () => icon('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M12 13.2l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L9.1 15.3l2-.3z" fill="currentColor" stroke-width="0.8"/>'),
  whatsapp: () => icon('<path d="M4.2 19.8l1.1-3.9A8.2 8.2 0 1 1 8.4 19z"/><path d="M9.2 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.2-.1.4 0 .5.6 1 1.4 1.8 2.4 2.3.2.1.4.1.5 0l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .5-.2 1.2-.7 1.5-.6.4-1.5.6-2.7.1-1.8-.7-3.5-2.3-4.4-4.1-.6-1.2-.5-2.3.4-3.4z" fill="currentColor" stroke="none"/>'),
  phone: () => icon('<path d="M5 4h3.2l1.6 4-2 1.3a11 11 0 0 0 4.9 4.9l1.3-2 4 1.6V17a2.5 2.5 0 0 1-2.7 2.5A15.5 15.5 0 0 1 2.5 6.7 2.5 2.5 0 0 1 5 4z"/>'),
  music: () => icon('<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
  instagram: () => icon('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".9" fill="currentColor"/>'),
  sparkle: () => icon('<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'),
  envelope: () => icon('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>'),
  heart: () => icon('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z" fill="currentColor"/>'),
  close: () => icon('<path d="M6 6l12 12M18 6L6 18"/>'),
  left: () => icon('<path d="M15 5l-7 7 7 7"/>'),
  right: () => icon('<path d="M9 5l7 7-7 7"/>'),
  down: () => icon('<path d="M6 9l6 6 6-6"/>'),
  car: () => icon('<path d="M5 16.5V12l1.8-4.6A2 2 0 0 1 8.7 6h6.6a2 2 0 0 1 1.9 1.4L19 12v4.5"/><path d="M3.5 12h17v4.5h-17z"/><circle cx="7.5" cy="16.5" r="1.6"/><circle cx="16.5" cy="16.5" r="1.6"/>'),
  petal: () => icon('<path d="M12 21c-4-3-6-6.5-6-10a6 6 0 0 1 12 0c0 3.5-2 7-6 10z"/><path d="M12 8v9"/><path d="M12 12l-2.5-2M12 14.5l2.5-2"/>'),
  dress: () => icon('<path d="M9 3h6l-1 4 4 13H6l4-13z"/><path d="M10 7h4"/>'),
  live: () => icon('<circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4"/>'),
  arrow: () => icon('<path d="M5 12h14M13 6l6 6-6 6"/>'),
};

/* ------------------------------------------------------------------ */
/* event icons (48px grid), chosen by events[].icon                       */
/* ------------------------------------------------------------------ */
const evIcon = (body) =>
  `<svg class="ev-ic" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${A}>${body}</svg>`;

const eventIcons = {
  haldi: () =>
    evIcon(`<path d="M7 25h34c0 8.5-7.6 15-17 15S7 33.5 7 25z"/><path d="M12 25c2-4.6 6.6-6.8 12-6.8S34 20.4 36 25"/>
      <path d="M17 44h14M21 40l-1 4M27 40l1 4"/><path d="M24 18c0-6 3.4-10 9.6-11.6-.2 6.4-3.6 10.2-9.6 11.6z"/>
      <path d="M23 18c-1.6-5-5.4-8-10.6-8.2 1 5.4 4.8 8 10.6 8.2z"/><circle cx="15" cy="31" r="1" fill="currentColor"/><circle cx="24" cy="33" r="1" fill="currentColor"/><circle cx="33" cy="31" r="1" fill="currentColor"/>`),
  mehndi: () =>
    evIcon(`<path d="M31 5l11 11-21.5 21.5c-2.5 2.5-6.8 3.8-9 2-1.8-2.2-.5-6.5 2-9z"/><path d="M27 9l11 11"/><path d="M10.5 38.5L5 44"/>
      <path d="M22 26c2-2 5-1.5 5.5.6.4 2-1.6 3.6-3.4 2.6"/><circle cx="17" cy="32" r="1" fill="currentColor"/><circle cx="29" cy="20" r="1" fill="currentColor"/>`),
  sangeet: () =>
    evIcon(`<path d="M18 36V10l22-5v25"/><circle cx="13" cy="36" r="5"/><circle cx="35" cy="30" r="5"/><path d="M18 17l22-5"/>`),
  baraat: () =>
    evIcon(`<path d="M10 14c-4 4-4 16 0 20h28c4-4 4-16 0-20z"/><ellipse cx="10" cy="24" rx="3.4" ry="10"/><ellipse cx="38" cy="24" rx="3.4" ry="10"/>
      <path d="M13 15l5 18 5-18 5 18 5-18 3 13"/><path d="M33 4c2 2 3.5 4 4.5 6.5M8 44c2-3 4-5 7-6.5"/>`),
  wedding: () =>
    evIcon(`<path d="M7 17c0-7 8-11 17-13 9 2 17 6 17 13z"/><path d="M24 4V1.5"/><path d="M10 17v25M38 17v25"/><path d="M5 42h38"/>
      <path d="M10 20q7 6 14 0 7 6 14 0"/><path d="M18 42v-5h12v5"/><path d="M24 36c-3-2.6-3.2-5.6 0-10 3.2 4.4 3 7.4 0 10z"/>`),
  reception: () =>
    evIcon(`<circle cx="18" cy="29" r="10"/><circle cx="30" cy="29" r="10"/><path d="M26 15l4-5 4 5-4 4z"/><path d="M40 6v5M37.5 8.5h5M9 9v4M7 11h4"/>`),
  kalash: () =>
    evIcon(`<path d="M18 16h12M16 20c-7 4-8 14-2 20 5 4 15 4 20 0 6-6 5-16-2-20z"/><path d="M24 16c-6-4-12-5-16-3 4 4 10 4 16 3zM24 16c6-4 12-5 16-3-4 4-10 4-16 3z"/><ellipse cx="24" cy="10" rx="4.5" ry="6"/>`),
};

export const eventIcon = (key) => (eventIcons[key] || eventIcons.kalash)();

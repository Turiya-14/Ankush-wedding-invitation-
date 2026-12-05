import { content, getLang, onLang, t, tr } from '../lib/i18n.js';
import { esc, $ } from '../lib/util.js';
import { sectionHead } from './common.js';

/**
 * The printed invitation card (one image per language). Tapping it opens the full-size
 * image, where the phone's own pinch-zoom works.
 */
const cardImage = (l) => {
  const v = tr(content.card?.image, l);
  return typeof v === 'string' ? { src: v } : v || {};
};

export function renderCard() {
  const { src: first, width, height } = cardImage(getLang());
  if (!first) return '';
  const size = width && height ? ` width="${Number(width)}" height="${Number(height)}"` : '';
  return `
  <section class="sec card-sec" id="card" aria-labelledby="card-title">
    ${sectionHead({ id: 'card-title', title: 'ui.cardTitle', intro: 'ui.cardIntro' })}
    <a class="card-frame reveal" href="${esc(first)}" target="_blank" rel="noopener">
      <img src="${esc(first)}"${size} loading="lazy" decoding="async" alt="" />
    </a>
  </section>`;
}

export function initCard() {
  const section = $('#card');
  if (!section) return;
  const link = $('.card-frame', section);
  const img = $('img', link);
  onLang((l) => {
    const { src, width, height } = cardImage(l);
    if (!src) return;
    if (img.getAttribute('src') !== src) img.src = src;
    if (width && height) {
      img.width = width;
      img.height = height;
    }
    img.alt = t('ui.cardAlt', l);
    link.href = src;
  });
}

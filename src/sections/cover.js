import { content, onLang } from '../lib/i18n.js';
import { toran, archOutline, icons, mandala } from '../lib/svg.js';
import { esc, $ } from '../lib/util.js';
import { coupleNames } from './common.js';

export function renderCover() {
  const { groom, bride, hashtag } = content.couple;
  return `
  <section class="cover" id="top" aria-labelledby="cover-names">
    <div class="toran-wrap">${toran()}</div>
    ${mandala('cover-mandala')}
    <p class="invocation" lang="mr" data-cover>${esc(content.invitation.invocation)}</p>

    <figure class="arch-frame" data-cover>
      <div class="arch-gold"></div>
      <div class="arch-photo">
        <img src="${esc(content.images.cover)}" width="1200" height="1500" fetchpriority="high" decoding="async" alt="" />
      </div>
      ${archOutline()}
    </figure>

    <h1 class="couple" id="cover-names">
      <span class="nm" data-cover>
        <span class="nm-en" lang="en">${esc(groom.en)}</span>
        <span class="nm-mr" lang="mr">${esc(groom.mr)}</span>
      </span>
      <span class="weds" data-cover data-t="ui.weds"></span>
      <span class="nm" data-cover>
        <span class="nm-en" lang="en">${esc(bride.en)}</span>
        <span class="nm-mr" lang="mr">${esc(bride.mr)}</span>
      </span>
    </h1>

    <div class="cover-date" data-cover>
      <span class="cd-rule" aria-hidden="true"></span>
      <span class="cover-dd" data-t="wedding.displayDate"></span>
      <span class="cd-rule" aria-hidden="true"></span>
    </div>
    <p class="cover-city" data-cover data-t="couple.city"></p>
    ${hashtag ? `<p class="cover-tag" data-cover>${esc(hashtag)}</p>` : ''}

    <a class="scroll-cue" href="#invitation" data-cover>
      <span data-t="ui.scroll"></span>
      <span class="scroll-cue-ic">${icons.down()}</span>
    </a>
  </section>`;
}

export function initCover() {
  const img = $('.cover .arch-photo img');
  onLang((l) => {
    img.alt = coupleNames(l);
  });
}

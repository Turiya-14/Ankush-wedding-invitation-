import { content } from '../lib/i18n.js';
import { toran, divider, icons, monogramParts } from '../lib/svg.js';
import { esc, telHref, waHref } from '../lib/util.js';

function instagramHandle(url) {
  try {
    const seg = new URL(url).pathname.split('/').filter(Boolean)[0];
    return seg ? `@${seg}` : 'Instagram';
  } catch {
    return 'Instagram';
  }
}

export function renderClosing() {
  const contacts = content.contacts || [];
  const parts = monogramParts(content.couple.monogram);
  return `
  <section class="sec closing" id="closing" aria-labelledby="closing-title">
    <div class="toran-wrap">${toran()}</div>
    <p class="eyebrow reveal" data-t="closing.complimentsLabel"></p>
    <h2 class="closing-names reveal" id="closing-title" data-t="closing.complimentsNames"></h2>
    ${divider('reveal')}
    ${
      contacts.length
        ? `<h3 class="contacts-title reveal" data-t="ui.contactUs"></h3>
    <ul class="contacts">
      ${contacts
        .map(
          (c, i) => `
        <li class="contact reveal">
          <p class="c-name" data-t="contacts.${i}.name"></p>
          <p class="c-rel" data-t="contacts.${i}.relation"></p>
          <p class="c-phone" dir="ltr">${esc(c.phone)}</p>
          <div class="c-actions">
            <a class="btn btn-sm btn-gold" href="${esc(telHref(c.phone))}">${icons.phone()}<span data-t="ui.call"></span></a>
            <a class="btn btn-sm btn-ghost-light" href="${esc(waHref(c.whatsapp || c.phone))}" target="_blank" rel="noopener">${icons.whatsapp()}<span data-t="ui.whatsapp"></span></a>
          </div>
        </li>`
        )
        .join('')}
    </ul>`
        : ''
    }
    <p class="closing-line reveal" data-t="closing.line"></p>
    <div class="closing-mono reveal" aria-hidden="true">
      <span>${esc(parts[0] || '')}</span><i>&amp;</i><span>${esc(parts.slice(1).join(' '))}</span>
    </div>
  </section>`;
}

export function renderFooter() {
  const b = content.brand || {};
  return `
  <footer class="site-foot">
    <p class="credit">${icons.heart()}<span data-t="brand.credit"></span></p>
    ${
      b.instagram
        ? `<a class="foot-ig" href="${esc(b.instagram)}" target="_blank" rel="noopener" data-t-attr="aria-label:ui.instagram">${icons.instagram()}<span>${esc(instagramHandle(b.instagram))}</span></a>`
        : ''
    }
    ${
      b.ctaUrl
        ? `<a class="foot-cta" href="${esc(b.ctaUrl)}" target="_blank" rel="noopener"><span data-t="brand.ctaText"></span>${icons.arrow()}</a>`
        : ''
    }
  </footer>`;
}


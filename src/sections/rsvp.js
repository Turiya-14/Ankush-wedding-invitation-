import { content, onLang, tr } from '../lib/i18n.js';
import { icons, corners, mandala } from '../lib/svg.js';
import { esc, $, telHref, waHref } from '../lib/util.js';

export const rsvpEnabled = () => !!content.rsvp?.enabled;

export function renderRsvp() {
  if (!rsvpEnabled()) return '';
  const r = content.rsvp;
  return `
  <section class="sec rsvp" id="rsvp" aria-labelledby="rsvp-title">
    <div class="rsvp-card reveal">
      ${corners()}
      ${mandala('rsvp-mandala')}
      <span class="rsvp-ic">${icons.envelope()}</span>
      <p class="eyebrow" data-t="ui.rsvp"></p>
      <h2 class="rsvp-title" id="rsvp-title" data-t="ui.rsvpTitle"></h2>
      ${r.byDate ? `<p class="rsvp-by" data-t="rsvp.byDate"></p>` : ''}
      <div class="rsvp-actions">
        ${r.whatsapp ? `<a class="btn btn-lg btn-gold rsvp-wa" href="#" target="_blank" rel="noopener">${icons.whatsapp()}<span data-t="ui.rsvpWhatsapp"></span></a>` : ''}
        ${r.phone ? `<a class="btn btn-lg btn-ghost-light rsvp-call" href="${esc(telHref(r.phone))}">${icons.phone()}<span data-t="ui.call"></span><span class="rsvp-num" dir="ltr">${esc(r.phone)}</span></a>` : ''}
      </div>
    </div>
  </section>`;
}

export function initRsvp() {
  if (!rsvpEnabled()) return;
  const wa = $('.rsvp-wa');
  if (!wa) return;
  onLang((l) => {
    wa.href = waHref(content.rsvp.whatsapp, tr(content.rsvp.message, l));
  });
}

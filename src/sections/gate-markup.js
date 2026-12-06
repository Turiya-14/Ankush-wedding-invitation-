/**
 * Markup of the opening card, as a pure function of content.json.
 *
 * It is used twice: at build time, vite.config.js writes it straight into index.html so the
 * card paints before any JavaScript has loaded; and by gate.js as a fallback when the page
 * was served without it. Keep it free of browser APIs (it also runs in Node).
 *
 * The card lies on the table showing its front. Opening it (gate.js) flips it over to the
 * envelope on its back; the flap lifts and the cover photo slides out and settles into place
 * on the cover.
 */
import { gateDefs, sealSvg, lotus, divider, archOutline } from '../lib/svg.js';
import { esc } from '../lib/util.js';

const pick = (v, l) => (v == null ? '' : typeof v === 'object' ? v[l] ?? v.en ?? v.mr ?? '' : String(v));

const flipIcon = `<svg class="ic gate-btn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 12a8 8 0 1 1-2.35-5.65"/><path d="M20 4v4.5h-4.5"/></svg>`;

export function gateMarkup(content) {
  const { groom, bride, monogram } = content.couple;
  const ui = content.ui;
  const both = (v, cls, tag = 'span') =>
    `<${tag} class="${cls}-mr" lang="mr">${esc(pick(v, 'mr'))}</${tag}><${tag} class="${cls}-en" lang="en">${esc(pick(v, 'en'))}</${tag}>`;
  return `
  <div class="gate" id="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title" aria-describedby="gate-names">
    ${gateDefs()}
    <div class="gate-bg"></div>
    <div class="gate-stage">
      <div class="gate-scene">
        <span class="gcard-shadow" aria-hidden="true"></span>
        <div class="gcard-tilt">
          <div class="gcard">
            <div class="gface gfront">
              <div class="gf-gold"><div class="gf-panel">
                <p class="gf-invocation" lang="mr">${esc(content.invitation.invocation)}</p>
                <div class="gf-seal" aria-hidden="true">${sealSvg(esc(monogram))}</div>
                <p class="gate-title" id="gate-title">${both(ui.youAreInvited, 'gate')}</p>
                ${divider('gf-divider')}
                <p class="gate-names" id="gate-names">
                  <span class="gn-en" lang="en">${esc(pick(groom, 'en'))} <i>&amp;</i> ${esc(pick(bride, 'en'))}</span>
                  <span class="gn-mr" lang="mr">${esc(pick(groom, 'mr'))} <i>${esc(pick(ui.and, 'mr'))}</i> ${esc(pick(bride, 'mr'))}</span>
                </p>
                <p class="gf-date">${both(content.wedding.displayDate, 'gd')}</p>
              </div></div>
              <span class="gf-sheen" aria-hidden="true"></span>
            </div>
            <div class="gface gback" aria-hidden="true">
              <div class="env-inside"></div>
              <div class="env-photo">
                <div class="arch-gold"></div>
                <div class="arch-photo"><img src="${esc(content.images.cover)}" width="1200" height="1500" decoding="async" alt="" /></div>
                ${archOutline()}
              </div>
              <div class="env-pocket"></div>
              <div class="env-flap">
                <div class="env-flap-gold"><div class="env-flap-face">${lotus('env-lotus')}</div></div>
                <div class="env-flap-in"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="gate-cta">
        <button class="gate-btn" type="button" aria-label="${esc(pick(ui.openInvitation, 'mr'))} · ${esc(pick(ui.openInvitation, 'en'))}">
          <span lang="mr">${esc(pick(ui.tapToOpen, 'mr'))}</span>
          <span class="gate-btn-sep" aria-hidden="true">·</span>
          <span lang="en">${esc(pick(ui.tapToOpen, 'en'))}</span>
          ${flipIcon}
        </button>
      </div>
    </div>
  </div>`;
}

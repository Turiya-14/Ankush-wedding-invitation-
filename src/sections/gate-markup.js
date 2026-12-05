/**
 * Markup of the opening gate, as a pure function of content.json.
 *
 * It is used twice: at build time, vite.config.js writes it straight into index.html so the
 * doors paint before any JavaScript has loaded; and by gate.js as a fallback when the page
 * was served without it. Keep it free of browser APIs (it also runs in Node).
 */
import { gateDefs, doorSvg, sealSvg } from '../lib/svg.js';
import { esc } from '../lib/util.js';

const pick = (v, l) => (v == null ? '' : typeof v === 'object' ? v[l] ?? v.en ?? v.mr ?? '' : String(v));

export function gateMarkup(content) {
  const { groom, bride, monogram } = content.couple;
  const ui = content.ui;
  return `
  <div class="gate" id="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title" aria-describedby="gate-names">
    ${gateDefs()}
    <div class="gate-bg"></div>
    <div class="gate-stage">
      <div class="door door-l">${doorSvg()}<span class="door-shade"></span></div>
      <div class="door door-r">${doorSvg()}<span class="door-shade"></span></div>

      <div class="gate-copy">
        <p class="gate-invocation" lang="mr">${esc(content.invitation.invocation)}</p>
        <p class="gate-title" id="gate-title">
          <span class="gate-mr" lang="mr">${esc(pick(ui.youAreInvited, 'mr'))}</span>
          <span class="gate-en" lang="en">${esc(pick(ui.youAreInvited, 'en'))}</span>
        </p>
      </div>

      <div class="seal" aria-hidden="true">
        <span class="seal-glow"></span>
        ${sealSvg(esc(monogram))}
      </div>

      <div class="gate-cta">
        <button class="gate-btn" type="button" aria-label="${esc(pick(ui.openInvitation, 'mr'))} · ${esc(pick(ui.openInvitation, 'en'))}">
          <span lang="mr">${esc(pick(ui.tapToOpen, 'mr'))}</span>
          <span class="gate-btn-sep" aria-hidden="true">·</span>
          <span lang="en">${esc(pick(ui.tapToOpen, 'en'))}</span>
        </button>
      </div>

      <p class="gate-names" id="gate-names">
        <span class="gn-en" lang="en">${esc(pick(groom, 'en'))} <i>&amp;</i> ${esc(pick(bride, 'en'))}</span>
        <span class="gn-mr" lang="mr">${esc(pick(groom, 'mr'))} ${esc(pick(ui.and, 'mr'))} ${esc(pick(bride, 'mr'))}</span>
      </p>
    </div>
  </div>`;
}

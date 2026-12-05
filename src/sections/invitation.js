import { content, onLang, tr } from '../lib/i18n.js';
import { corners, kalash, divider } from '../lib/svg.js';
import { esc, $$ } from '../lib/util.js';
import { fullName } from './common.js';

/** One side of the couple: name, "eldest son of", parents, home town. */
const person = (who, rel, parents, place) => `
      <div class="inv-person">
        <p class="inv-name" data-full="${who}"></p>
        <p class="inv-rel" data-t="ui.${rel}"></p>
        <p class="inv-parents" data-t="families.${parents}"></p>
        ${content.families[place] ? `<p class="inv-place" data-t="families.${place}"></p>` : ''}
      </div>`;

export function renderInvitation() {
  const { heading } = content.invitation;
  const fam = content.families;
  return `
  <section class="sec invitation" id="invitation" aria-labelledby="inv-title">
    <div class="inv-card reveal">
      ${corners()}
      ${kalash()}
      <h2 class="inv-heading" id="inv-title">
        <span class="inv-mr" lang="mr">${esc(tr(heading, 'mr'))}</span>
        <span class="inv-en" lang="en">${esc(tr(heading, 'en'))}</span>
      </h2>
      ${divider()}
      ${fam.blessingLine ? `<p class="inv-blessing" data-t="families.blessingLine"></p>` : ''}
      <p class="inv-body" data-t="invitation.body"></p>
      ${person('groom', 'sonOf', 'groomParents', 'groomPlace')}
      <p class="inv-weds" aria-hidden="true"><span data-t="ui.weds"></span></p>
      ${person('bride', 'daughterOf', 'brideParents', 'bridePlace')}
      ${divider('is-bottom')}
    </div>
  </section>`;
}

export function initInvitation() {
  const els = $$('[data-full]');
  onLang((l) => {
    els.forEach((el) => {
      el.textContent = fullName(content.couple[el.dataset.full], l);
    });
  });
}

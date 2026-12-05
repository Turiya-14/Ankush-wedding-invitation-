import { content, getLang, onLang, tr } from '../lib/i18n.js';
import { googleCalendarUrl, downloadIcs } from '../lib/calendar.js';
import { ceremonyEvent } from '../lib/time.js';
import { icons } from '../lib/svg.js';
import { $$ } from '../lib/util.js';

export const fullName = (person, l = getLang()) => (l === 'mr' ? person.fullMr || person.mr : person.fullEn || person.en);

export const coupleNames = (l = getLang()) =>
  `${tr(content.couple.groom, l)} ${tr(content.ui.and, l)} ${tr(content.couple.bride, l)}`;

/** Section header: eyebrow line, title, divider. */
export const sectionHead = ({ id, title, intro, light = false }) => `
  <header class="sec-head reveal${light ? ' is-light' : ''}">
    ${intro ? `<p class="eyebrow" data-t="${intro}"></p>` : ''}
    <h2 class="sec-title" id="${id}" data-t="${title}"></h2>
    <span class="sec-rule" aria-hidden="true"></span>
  </header>`;

/** Resolves an event for calendar menus: an index into content.events, or "wedding". */
export function calendarEvent(key) {
  if (key === 'wedding') {
    return (
      ceremonyEvent() || {
        id: 'wedding',
        name: content.invitation.heading,
        startISO: content.wedding.dateISO,
        venue: content.venue.name,
        address: content.venue.address,
        mapsQuery: content.venue.mapsQuery,
        mapsUrl: content.venue.mapsUrl,
      }
    );
  }
  return content.events[Number(key)];
}

export const calMenu = (key, cls = '') => `
  <details class="cal-menu ${cls}" data-ev="${key}">
    <summary class="btn btn-sm btn-outline">${icons.calendar()}<span data-t="ui.addToCalendar"></span></summary>
    <div class="cal-pop">
      <a class="cal-opt cal-g" href="#" target="_blank" rel="noopener">${icons.calendar()}<span data-t="ui.googleCalendar"></span></a>
      <button class="cal-opt cal-ics" type="button">${icons.calendar()}<span data-t="ui.appleCalendar"></span></button>
    </div>
  </details>`;

export function initCalMenus(root = document) {
  const menus = $$('.cal-menu', root);
  menus.forEach((menu) => {
    const ev = calendarEvent(menu.dataset.ev);
    if (!ev) return;
    const g = menu.querySelector('.cal-g');
    onLang((l) => {
      g.href = googleCalendarUrl(ev, l);
    });
    menu.querySelector('.cal-ics').addEventListener('click', () => {
      downloadIcs(ev, getLang());
      menu.open = false;
    });
    menu.addEventListener('toggle', () => {
      if (menu.open) $$('.cal-menu[open]').forEach((m) => m !== menu && (m.open = false));
    });
  });
  document.addEventListener('click', (e) => {
    $$('.cal-menu[open]').forEach((m) => {
      if (!m.contains(e.target)) m.open = false;
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    $$('.cal-menu[open]').forEach((m) => {
      m.open = false;
      m.querySelector('summary')?.focus();
    });
  });
}

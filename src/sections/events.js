import { content, onLang } from '../lib/i18n.js';
import { formatDate, formatTimeRange } from '../lib/time.js';
import { mapsSearchUrl } from '../lib/calendar.js';
import { toran, eventIcon, icons } from '../lib/svg.js';
import { esc, $$, luminance, mix } from '../lib/util.js';
import { sectionHead, calMenu } from './common.js';

const safeColor = (c, fallback) => (/^#[0-9a-f]{3,8}$/i.test(String(c || '').trim()) ? c.trim() : fallback);

export function renderEvents() {
  const gold = content.theme.gold;
  const items = content.events
    .map((ev, i) => {
      const accent = safeColor(ev.accent, gold);
      const ink = luminance(accent) > 0.32 ? content.theme.text : content.theme.ivory;
      const soft = mix(accent, content.theme.ivory, 0.86);
      const swatches = (ev.swatches || [])
        .map((c) => `<span class="sw" style="background:${safeColor(c, gold)}"></span>`)
        .join('');
      return `
      <li class="tl-item reveal" style="--accent:${accent};--accent-ink:${ink};--accent-soft:${soft}">
        <span class="tl-node">${eventIcon(ev.icon)}</span>
        <article class="ev-card" aria-labelledby="ev-${i}">
          <h3 class="ev-name" id="ev-${i}" data-t="events.${i}.name"></h3>
          ${ev.blurb ? `<p class="ev-blurb" data-t="events.${i}.blurb"></p>` : ''}
          <p class="ev-when">
            <span class="ev-date" data-ev-date="${i}"></span>
            <span class="ev-time" data-ev-time="${i}"></span>
          </p>
          <p class="ev-venue">${icons.pin()}<span><span class="ev-vname" data-t="events.${i}.venue"></span>${
            ev.address ? `<span class="ev-addr" data-t="events.${i}.address"></span>` : ''
          }</span></p>
          ${
            ev.dressCode
              ? `<p class="ev-dress">${icons.dress()}<span><span class="ev-dl" data-t="ui.dressCode"></span><span data-t="events.${i}.dressCode"></span></span><span class="swatches" aria-hidden="true">${swatches}</span></p>`
              : ''
          }
          <div class="ev-actions">
            ${
              ev.mapsUrl || ev.mapsQuery
                ? `<a class="btn btn-sm btn-solid" href="${esc(ev.mapsUrl || mapsSearchUrl(ev.mapsQuery))}" target="_blank" rel="noopener">${icons.pin()}<span data-t="ui.getDirections"></span></a>`
                : ''
            }
            ${calMenu(i)}
          </div>
        </article>
      </li>`;
    })
    .join('');

  return `
  <section class="sec events" id="events" aria-labelledby="events-title">
    <div class="toran-wrap">${toran()}</div>
    ${sectionHead({ id: 'events-title', title: 'ui.events', intro: 'ui.eventsIntro' })}
    <div class="timeline">
      <span class="tl-track" aria-hidden="true"><span class="tl-line"></span></span>
      <ol class="tl-list">${items}</ol>
    </div>
  </section>`;
}

export function initEvents() {
  const dates = $$('[data-ev-date]');
  const times = $$('[data-ev-time]');
  onLang((l) => {
    dates.forEach((el) => {
      el.textContent = formatDate(content.events[el.dataset.evDate].startISO, {}, l);
    });
    times.forEach((el) => {
      // only the start time is shown (endISO is used for calendar entries and the live schedule)
      const ev = content.events[el.dataset.evTime];
      el.textContent = formatTimeRange(ev.startISO, ev.showEnd ? ev.endISO : null, l);
    });
  });
}

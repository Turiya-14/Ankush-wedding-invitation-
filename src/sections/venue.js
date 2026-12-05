import { content, onLang, t, tr } from '../lib/i18n.js';
import { mapsDirectionsUrl } from '../lib/calendar.js';
import { icons } from '../lib/svg.js';
import { esc, $ } from '../lib/util.js';
import { sectionHead } from './common.js';

export function renderVenue() {
  const v = content.venue;
  return `
  <section class="sec venue" id="venue" aria-labelledby="venue-title">
    ${sectionHead({ id: 'venue-title', title: 'ui.venue', intro: 'ui.venueIntro' })}
    ${
      v.photo
        ? `<figure class="venue-photo reveal">
      <img src="${esc(v.photo)}" width="1200" height="800" loading="lazy" decoding="async" alt="" />
    </figure>`
        : ''
    }
    <div class="venue-info reveal">
      <h3 class="venue-name" data-t="venue.name"></h3>
      <p class="venue-addr">${icons.pin()}<span data-t="venue.address"></span></p>
    </div>
    <div class="map-wrap reveal">
      <iframe class="map-frame" title="" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
    </div>
    <a class="btn btn-lg btn-solid venue-dir reveal" href="${esc(v.mapsUrl || mapsDirectionsUrl(v.mapsQuery))}" target="_blank" rel="noopener">
      ${icons.pin()}<span data-t="ui.getDirections"></span>
    </a>
    ${v.note ? `<p class="venue-note reveal">${icons.car()}<span data-t="venue.note"></span></p>` : ''}
  </section>`;
}

export function initVenue() {
  const v = content.venue;
  const img = $('.venue-photo img');
  const frame = $('.map-frame');
  onLang((l) => {
    if (img) img.alt = tr(v.name, l);
    frame.title = `${t('ui.mapTitle', l)}: ${tr(v.name, l)}`;
  });
  // Load the (heavy) Google Maps embed only when the guest scrolls near it.
  const src = `https://www.google.com/maps?q=${encodeURIComponent(v.mapsQuery)}&output=embed`;
  const load = () => {
    if (!frame.src) frame.src = src;
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          load();
          io.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    io.observe(frame);
  } else load();
}

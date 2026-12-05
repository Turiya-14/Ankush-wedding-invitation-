import { content, getLang, t, tr } from './i18n.js';
import { ms } from './time.js';

/** 20261208T043000Z */
const utcStamp = (instant) => new Date(instant).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

const coupleLine = (l) => `${tr(content.couple.groom, l)} ${t('ui.and', l)} ${tr(content.couple.bride, l)}`;

function eventTimes(ev) {
  const start = ms(ev.startISO);
  const end = ev.endISO ? ms(ev.endISO) : start + 3 * 60 * 60 * 1000;
  return { start, end };
}

function eventText(ev, l = getLang()) {
  const title = `${tr(ev.name, l)} · ${coupleLine(l)}`;
  const location = [tr(ev.venue, l), tr(ev.address, l)].filter(Boolean).join(', ');
  const lines = [`${t('invitation.heading', l)}: ${coupleLine(l)}`];
  if (ev.dressCode) lines.push(`${t('ui.dressCode', l)}: ${tr(ev.dressCode, l)}`);
  if (ev.mapsUrl || ev.mapsQuery) lines.push(ev.mapsUrl || mapsSearchUrl(ev.mapsQuery));
  if (content.meta?.siteUrl) lines.push(content.meta.siteUrl);
  return { title, location, details: lines.join('\n') };
}

export const mapsSearchUrl = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
export const mapsDirectionsUrl = (query) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;

export function googleCalendarUrl(ev, l = getLang()) {
  const { start, end } = eventTimes(ev);
  const { title, location, details } = eventText(ev, l);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${utcStamp(start)}/${utcStamp(end)}`,
    details,
    location,
    ctz: 'Asia/Kolkata',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/* ---------- .ics (RFC 5545) ---------- */
const icsEscape = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Folds lines at 75 octets (UTF-8 aware, so Marathi text stays valid). */
function fold(line) {
  const enc = new TextEncoder();
  const out = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > 74) {
      out.push(cur);
      cur = ' ' + ch;
      bytes = 1 + b;
    } else {
      cur += ch;
      bytes += b;
    }
  }
  out.push(cur);
  return out.join('\r\n');
}

export function buildIcs(ev, l = getLang()) {
  const { start, end } = eventTimes(ev);
  const { title, location, details } = eventText(ev, l);
  let host = 'vivahsandesh';
  try {
    host = new URL(content.meta.siteUrl).hostname;
  } catch {
    /* keep default */
  }
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vivah Sandesh//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${ev.id || 'event'}-${utcStamp(start)}@${host}`,
    `DTSTAMP:${utcStamp(Date.now())}`,
    `DTSTART:${utcStamp(start)}`,
    `DTEND:${utcStamp(end)}`,
    `SUMMARY:${icsEscape(title)}`,
    `LOCATION:${icsEscape(location)}`,
    `DESCRIPTION:${icsEscape(details)}`,
    content.meta?.siteUrl ? `URL:${content.meta.siteUrl}` : '',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsEscape(title)}`,
    'TRIGGER:-PT3H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);
  return lines.map(fold).join('\r\n') + '\r\n';
}

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Opens the event in the phone's calendar (iOS) or downloads a .ics file (Android / desktop). */
export function downloadIcs(ev, l = getLang()) {
  const ics = buildIcs(ev, l);
  const name = `${(ev.id || 'event').replace(/[^a-z0-9-]+/gi, '-')}.ics`;
  if (isIOS()) {
    window.location.href = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
    return;
  }
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

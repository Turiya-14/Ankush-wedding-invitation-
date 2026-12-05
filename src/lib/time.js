import { content, getLang, localDigits, t } from './i18n.js';

/**
 * Clock + India Standard Time helpers.
 * Test mode: add ?now=2026-12-10T20:00 to the URL (read as IST unless it carries an offset).
 * The forced clock keeps ticking from that moment.
 */
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const TZ = 'Asia/Kolkata';

function parseForcedNow() {
  try {
    const raw = new URLSearchParams(location.search).get('now');
    if (!raw) return 0;
    let s = raw.trim().replace(' ', '+');
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += 'T00:00';
    if (!/(z|[+-]\d{2}:?\d{2})$/i.test(s)) s += '+05:30';
    const ms = Date.parse(s);
    return Number.isNaN(ms) ? 0 : ms - Date.now();
  } catch {
    return 0;
  }
}

const offset = parseForcedNow();
export const isTestClock = offset !== 0;
export const now = () => Date.now() + offset;

export const ms = (iso) => Date.parse(iso);

/** "2026-12-10" for the IST calendar day that contains the instant. */
export const istDayKey = (instant) => new Date(instant + IST_OFFSET_MS).toISOString().slice(0, 10);

const istParts = (instant) => {
  const d = new Date(instant + IST_OFFSET_MS);
  return { h: d.getUTCHours(), m: d.getUTCMinutes() };
};

const locale = (l) => (l === 'mr' ? 'mr-IN' : 'en-IN');

// Creating an Intl.DateTimeFormat is slow (locale data lookup); build each variant once.
const fmtCache = new Map();
const dtf = (loc, opts) => {
  const key = loc + JSON.stringify(opts);
  if (!fmtCache.has(key)) fmtCache.set(key, new Intl.DateTimeFormat(loc, { timeZone: TZ, ...opts }));
  return fmtCache.get(key);
};

export function formatDate(iso, { year = false, weekday = true } = {}, l = getLang()) {
  return dtf(locale(l), {
    weekday: weekday ? 'long' : undefined,
    day: 'numeric',
    month: 'long',
    year: year ? 'numeric' : undefined,
  }).format(new Date(iso));
}

export function formatWeekday(iso, l = getLang()) {
  return dtf(locale(l), { weekday: 'long' }).format(new Date(iso));
}

// Marathi day parts: सकाळी (morning) till noon, दुपारी till 4 PM, सायंकाळी till 8 PM, then रात्री.
const dayPart = (h) => (h >= 4 && h < 12 ? 'morning' : h >= 12 && h < 16 ? 'afternoon' : h >= 16 && h < 20 ? 'evening' : 'night');

function clock(instant) {
  const { h, m } = istParts(instant);
  return { h, text: `${h % 12 || 12}:${String(m).padStart(2, '0')}` };
}

/** "7:00 PM", "10:00 AM – 1:00 PM" or, in Marathi, "सायंकाळी ७:०० वा.", "सकाळी १०:०० – दुपारी १:०० वा.". */
export function formatTimeRange(startIso, endIso, l = getLang()) {
  const s = clock(ms(startIso));
  const e = endIso ? clock(ms(endIso)) : null;
  if (l === 'mr') {
    const words = content.ui?.timeWordsMr || {};
    const sp = words[dayPart(s.h)] || '';
    let out = `${sp} ${s.text}`.trim();
    if (e) {
      const ep = words[dayPart(e.h)] || '';
      out += ` – ${ep === sp ? '' : ep + ' '}${e.text}`;
    }
    return localDigits(`${out} ${words.suffix || ''}`.trim(), l);
  }
  const fmt = dtf('en-US', { hour: 'numeric', minute: '2-digit' });
  return e ? `${fmt.format(new Date(startIso))} – ${fmt.format(new Date(endIso))}` : fmt.format(new Date(startIso));
}

export function formatTestClock(l = getLang()) {
  const f = dtf(locale(l), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${t('ui.testClock', l)}: ${f.format(new Date(now()))} IST`;
}

/* ---------- schedule state shared by countdown + live ribbon ---------- */
const sortedEvents = () => [...(content.events || [])].sort((a, b) => ms(a.startISO) - ms(b.startISO));

export function ceremonyEvent() {
  const start = ms(content.wedding.dateISO);
  return sortedEvents().find((e) => ms(e.startISO) === start) || null;
}

/** True on the wedding's IST calendar day, and while the ceremony itself is running past midnight. */
export function isWeddingDay(at = now()) {
  const start = ms(content.wedding.dateISO);
  if (istDayKey(at) === istDayKey(start)) return true;
  const c = ceremonyEvent();
  return !!c && at >= ms(c.startISO) && at < ms(c.endISO || c.startISO);
}

/**
 * { mode: 'count', event } – counting down to the next upcoming event
 * { mode: 'today' }        – wedding day, or an event is in progress with none left to count to
 * { mode: 'after' }        – the last event has ended
 */
export function scheduleState(at = now()) {
  const events = sortedEvents();
  if (!events.length) {
    const w = ms(content.wedding.dateISO);
    if (isWeddingDay(at)) return { mode: 'today' };
    return at < w ? { mode: 'count', event: { name: content.invitation.heading, startISO: content.wedding.dateISO } } : { mode: 'after' };
  }
  if (isWeddingDay(at)) return { mode: 'today' };
  const lastEnd = Math.max(...events.map((e) => ms(e.endISO || e.startISO)));
  if (at >= lastEnd) return { mode: 'after' };
  const next = events.find((e) => ms(e.startISO) > at);
  return next ? { mode: 'count', event: next } : { mode: 'today' };
}

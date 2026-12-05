import content from '../content.json';

/**
 * Bilingual text layer. Every visible string lives in content.json as { en, mr }
 * (a plain string is also accepted and shown in both languages).
 *
 * Markup binds to content with attributes, so a language switch updates the DOM live:
 *   data-t="ui.events"                    -> textContent
 *   data-t-attr="aria-label:ui.close"     -> attributes (several separated by ";")
 */
const STORAGE_KEY = 'vivah-sandesh-lang';
const LANGS = ['mr', 'en'];
const listeners = new Set();

function initialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch {
    /* storage blocked (private mode): fall back to default */
  }
  return LANGS.includes(content.meta?.defaultLang) ? content.meta.defaultLang : 'en';
}

let lang = initialLang();

export const getLang = () => lang;

/** Picks the current-language value of a {en, mr} object, or returns a plain string as is. */
export function tr(value, l = lang) {
  if (value == null) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  return value[l] ?? value.en ?? value.mr ?? '';
}

/** Resolves a dotted path such as "events.0.name" inside content.json. */
export const get = (path) => path.split('.').reduce((obj, key) => (obj == null ? obj : obj[key]), content);

export const t = (path, l = lang) => tr(get(path), l);

const DEVANAGARI_DIGITS = '०१२३४५६७८९';

/** Numbers are written in Devanagari digits in Marathi (१० डिसेंबर), as on the printed card. */
export const localDigits = (value, l = lang) =>
  l === 'mr' ? String(value).replace(/[0-9]/g, (d) => DEVANAGARI_DIGITS[d]) : String(value);

export function applyDom(root = document) {
  root.querySelectorAll('[data-t]').forEach((el) => {
    el.textContent = t(el.dataset.t);
  });
  root.querySelectorAll('[data-t-attr]').forEach((el) => {
    el.dataset.tAttr.split(';').forEach((pair) => {
      const i = pair.indexOf(':');
      if (i > 0) el.setAttribute(pair.slice(0, i).trim(), t(pair.slice(i + 1).trim()));
    });
  });
}

/** Registers a callback that runs now and on every language change. */
export function onLang(fn) {
  listeners.add(fn);
  fn(lang);
  return () => listeners.delete(fn);
}

export function setLang(next) {
  if (!LANGS.includes(next) || next === lang) return;
  lang = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore */
  }
  syncDocumentLang();
  applyDom();
  listeners.forEach((fn) => fn(lang));
}

export function syncDocumentLang() {
  document.documentElement.lang = lang;
  document.documentElement.dataset.lang = lang;
}

export { content };

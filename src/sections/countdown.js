import { content, localDigits, onLang, t, tr } from '../lib/i18n.js';
import { now, ms, scheduleState, formatDate, formatTimeRange } from '../lib/time.js';
import { $, $$ } from '../lib/util.js';

const UNITS = [
  ['d', 'ui.days'],
  ['h', 'ui.hours'],
  ['m', 'ui.minutes'],
  ['s', 'ui.seconds'],
];

export function renderCountdown() {
  return `
  <section class="sec band countdown" id="countdown" aria-labelledby="cd-title">
    <p class="eyebrow cd-eyebrow"></p>
    <h2 class="cd-title" id="cd-title"></h2>
    <p class="cd-when"></p>
    <div class="cd-grid reveal" role="timer">
      ${UNITS.map(
        ([u, label]) => `
        <div class="cd-box">
          <span class="cd-num" data-unit="${u}">00</span>
          <span class="cd-lbl" data-t="${label}"></span>
        </div>`
      ).join('')}
    </div>
    <p class="cd-line" hidden></p>
  </section>`;
}

export function initCountdown() {
  const section = $('#countdown');
  const eyebrow = $('.cd-eyebrow', section);
  const title = $('.cd-title', section);
  const when = $('.cd-when', section);
  const grid = $('.cd-grid', section);
  const line = $('.cd-line', section);
  const nums = Object.fromEntries($$('.cd-num', section).map((el) => [el.dataset.unit, el]));
  let key = '';

  function paintLabels(state, l) {
    section.dataset.mode = state.mode;
    if (state.mode === 'count') {
      eyebrow.hidden = false;
      eyebrow.textContent = t('ui.countdownTo', l);
      title.textContent = tr(state.event.name, l);
      when.hidden = false;
      when.textContent = `${formatDate(state.event.startISO, {}, l)} · ${formatTimeRange(state.event.startISO, null, l)}`;
      grid.hidden = false;
      line.hidden = true;
    } else if (state.mode === 'today') {
      eyebrow.hidden = true;
      title.textContent = t('ui.today', l);
      grid.hidden = true;
      when.hidden = true;
      line.hidden = false;
      line.textContent = t('ui.todayLine', l);
    } else {
      eyebrow.hidden = true;
      title.textContent = t('ui.thankYou', l);
      grid.hidden = true;
      when.hidden = true;
      line.hidden = false;
      line.textContent = tr(content.closing.line, l);
    }
  }

  let lang = 'en';
  function update() {
    const state = scheduleState();
    const k = `${state.mode}|${state.event?.startISO || ''}|${lang}`;
    if (k !== key) {
      key = k;
      paintLabels(state, lang);
    }
    if (state.mode !== 'count') return;
    let diff = Math.max(0, ms(state.event.startISO) - now());
    const d = Math.floor(diff / 864e5);
    diff -= d * 864e5;
    const h = Math.floor(diff / 36e5);
    diff -= h * 36e5;
    const m = Math.floor(diff / 6e4);
    const s = Math.floor((diff - m * 6e4) / 1000);
    const vals = { d, h, m, s };
    for (const u in vals) {
      const v = localDigits(String(vals[u]).padStart(2, '0'), lang);
      if (nums[u].textContent !== v) nums[u].textContent = v;
    }
  }

  onLang((l) => {
    lang = l;
    update();
  });
  setInterval(update, 1000);
}

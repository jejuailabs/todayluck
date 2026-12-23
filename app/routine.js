// The logged-in daily routine dashboard: what was finished today, what is still left, and which deeper readings
// have not been tried for a while. Completion comes only from real records in state.days (never faked).
import { SHOW_PRICES } from './plans.js';
import { t, fmtDate } from './i18n.js';
import { state, today, isDone, entries } from './store.js';
import { member } from './cloud.js';

const SEEN_KEY = 'todayluck-seen';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAY = 864e5;

function seen() { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {}; } catch { return {}; } }
/** Remember when a deep report was opened on this device (local only). */
export function noteVisit(kind) {
  if (!['saju', 'year', 'palm', 'face'].includes(kind)) return;
  try { const s = seen(); if (s[kind] === today()) return; s[kind] = today(); localStorage.setItem(SEEN_KEY, JSON.stringify(s)); } catch {}
}
const daysSince = date => Math.max(0, Math.round((Date.parse(today()) - Date.parse(date)) / DAY));

/** Today's five light routines, checked against the real records saved today. */
export function todayItems() {
  const day = state.days[today()] || {}, made = entries(today(), 'charms').length > 0, num = isDone('numbers'), freq = isDone('frequency');
  return [
    { id: 'draw', key: 'rtItem1', hint: 'rtItem1Hint', route: 'draw', done: isDone('draw') || !!day.self || !!day.mood },
    { id: 'tarot', key: 'rtItem2', hint: 'rtItem2Hint', route: 'tarot', done: isDone('tarot') },
    { id: 'cookie', key: 'rtItem3', hint: 'rtItem3Hint', route: 'cookie', done: isDone('cookie') },
    { id: 'numbers', key: 'rtItem4', hint: 'rtItem4Hint', route: num && !freq ? 'frequency' : 'numbers', done: num || freq },
    { id: 'charm', key: 'rtItem5', hint: 'rtItem5Hint', route: made && SHOW_PRICES ? 'shop' : 'charm', done: made },
  ];
}

function lastSaju() {
  const dates = Object.keys(state.days).filter(d => state.days[d]?.saju).sort();
  return dates[dates.length - 1] || '';
}

/** Evergreen readings that are missing or have not been opened for a while — up to three chips. */
export function analyses() {
  const p = state.profile, s = seen(), out = [];
  if (p.type && !/^[AO][HC]$/.test(p.sub || '')) out.push({ id: 'sub', labelKey: 'rtChipSub', route: 'rarity', ago: null });
  const palm = state.palm?.reading?.date || s.palm || '';
  if (!palm) out.push({ id: 'palm', labelKey: 'rtChipPalm', route: 'report/palm', ago: null });
  else if (daysSince(palm) >= 30) out.push({ id: 'palm', labelKey: 'rtChipPalm', route: 'report/palm', ago: daysSince(palm) });
  const face = state.face?.reading?.date || s.face || '';
  if (!face) out.push({ id: 'face', labelKey: 'rtChipFace', route: 'report/face', ago: null });
  else if (daysSince(face) >= 30) out.push({ id: 'face', labelKey: 'rtChipFace', route: 'report/face', ago: daysSince(face) });
  if (!p.birth) out.push({ id: 'saju', labelKey: 'rtChipSajuNeed', route: 'report/saju', ago: null });
  else { const d = s.saju || lastSaju(); if (!d) out.push({ id: 'saju', labelKey: 'rtChipSaju', route: 'report/saju', ago: null }); else if (daysSince(d) >= 60) out.push({ id: 'saju', labelKey: 'rtChipSaju', route: 'report/saju', ago: daysSince(d) }); }
  if (p.birth) { const d = s.year || ''; if (!d) out.push({ id: 'year', labelKey: 'rtChipYear', route: 'report/year', ago: null }); else if (daysSince(d) >= 90) out.push({ id: 'year', labelKey: 'rtChipYear', route: 'report/year', ago: daysSince(d) }); }
  return out.slice(0, 3);
}

/** One-word labels and icons for the compact strip. */
const ICON = { draw: '🎫', tarot: '🃏', cookie: '🥠', numbers: '🔢', charm: '🧿' };
const SHORT = { draw: 'rtShort1', tarot: 'rtShort2', cookie: 'rtShort3', numbers: 'rtShort4', charm: 'rtShort5' };

/** The routine card: a slim one-row icon strip (about 80–100px tall) so the hero stays above the fold. */
export function card() {
  const mem = member(), list = todayItems(), n = list.length, doneN = list.filter(x => x.done).length, pct = Math.round(doneN / n * 100), an = analyses();
  const label = t('rtProgress', { done: doneN, total: n });
  return `<section class="routine-card slim${mem ? '' : ' guest'}" aria-label="${esc(t('rtTitle'))}">
    <div class="rb-head">
      <span class="rb-kicker">${esc(t('rtToday'))}</span>
      <span class="rb-score" aria-label="${esc(label)}"><b>${doneN}</b><span>/${n}</span></span>
      <span class="rb-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${doneN}" aria-label="${esc(label)}"><i style="width:${pct}%"></i></span>
    </div>
    <ol class="rb-items">${list.map(x => `<li><a href="#${x.route}" class="rb-item${x.done ? ' done' : ''}" data-rt="${x.id}" aria-label="${esc(t(x.key))} · ${esc(x.done ? t('rtDone') : t('rtTodo'))}">
      <span class="rb-ico" aria-hidden="true">${ICON[x.id]}</span>
      <span class="rb-lab">${esc(t(x.id === 'numbers' && x.route === 'frequency' ? 'rtShortFreq' : SHORT[x.id]))}</span>
      <i class="rb-badge" aria-hidden="true">${x.done ? '✓' : ''}</i></a></li>`).join('')}</ol>
    ${doneN === n ? `<span class="rb-all" aria-hidden="true">✓ ${esc(t('rtAllDoneShort'))}</span>` : ''}
    ${mem ? '' : `<button type="button" class="rb-login" data-action="signin">${esc(t('logIn'))}</button>`}
    ${an.length ? `<details class="rb-more"><summary>${esc(t('rtMore'))} <b>${an.length}</b></summary><div class="rb-chips">${an.map(x => `<a class="rt-chip" href="#${x.route}" data-rt-chip="${x.id}"><b>${esc(t(x.labelKey))}</b><small>${esc(x.ago == null ? t('rtChipNew') : t('rtChipAgo', { n: x.ago }))}</small></a>`).join('')}</div></details>` : ''}
  </section>`;
}

/** Re-render every routine slot on the current page after a state change. */
export function refresh() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('.routine-slot').forEach(slot => { slot.innerHTML = card(slot.dataset.where || 'home'); });
}

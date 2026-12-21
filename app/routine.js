// The logged-in daily routine dashboard: what was finished today, what is still left, and which deeper readings
// have not been tried for a while. Completion comes only from real records in state.days (never faked).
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
    { id: 'charm', key: 'rtItem5', hint: 'rtItem5Hint', route: made ? 'shop' : 'charm', done: made },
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

/** The routine card. `where` is 'home' or 'mypage' (used when the card refreshes itself). */
export function card() {
  if (!member()) {
    const preview = ['rtItem1', 'rtItem2', 'rtItem3', 'rtItem4', 'rtItem5'];
    return `<section class="card routine-card guest">
      <header class="rt-head"><div><p class="rt-kicker">TODAYLUCK ROUTINE</p><h3>${esc(t('rtGuestTitle'))}</h3></div><span class="rt-lock" aria-hidden="true">🔒</span></header>
      <p class="rt-lead">${esc(t('rtGuestLead'))}</p>
      <ol class="rt-list preview">${preview.map((k, i) => `<li class="rt-item"><span class="rt-check" aria-hidden="true">${i + 1}</span><span class="rt-copy"><b>${esc(t(k))}</b></span><em class="rt-state">${esc(t('rtTodo'))}</em></li>`).join('')}</ol>
      <div class="button-row rt-guest-cta"><button type="button" class="primary-button small-button" data-action="signin">${esc(t('rtGuestCta'))}</button></div>
    </section>`;
  }
  const list = todayItems(), n = list.length, doneN = list.filter(x => x.done).length, pct = Math.round(doneN / n * 100), an = analyses();
  return `<section class="card routine-card">
    <header class="rt-head">
      <div><p class="rt-kicker">${esc(fmtDate(today()))} · TODAYLUCK ROUTINE</p><h3>${esc(t('rtTitle'))}</h3></div>
      <div class="rt-score" aria-label="${esc(t('rtProgress', { done: doneN, total: n }))}"><strong>${doneN}</strong><span>/ ${n}</span></div>
    </header>
    <div class="rt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${doneN}" aria-label="${esc(t('rtProgress', { done: doneN, total: n }))}"><i style="width:${pct}%"></i></div>
    <p class="rt-progress">${esc(t('rtProgress', { done: doneN, total: n }))}</p>
    <ol class="rt-list">${list.map((x, i) => `<li class="rt-item ${x.done ? 'done' : ''}"><a href="#${x.route}" data-rt="${x.id}">
      <span class="rt-check" aria-hidden="true">${x.done ? '✓' : i + 1}</span>
      <span class="rt-copy"><b>${esc(t(x.key))}</b><small>${esc(t(x.hint))}</small></span>
      <em class="rt-state">${esc(x.done ? t('rtDone') : t('rtTodo'))}</em></a></li>`).join('')}</ol>
    ${doneN === n ? `<p class="rt-all">${esc(t('rtAllDone'))}</p>` : ''}
    ${an.length ? `<div class="rt-analyses"><h4>${esc(t('rtAnalysis'))}</h4><p class="muted">${esc(t('rtAnalysisLead'))}</p>
      <div class="rt-chips">${an.map(x => `<a class="rt-chip" href="#${x.route}" data-rt-chip="${x.id}"><b>${esc(t(x.labelKey))}</b><small>${esc(x.ago == null ? t('rtChipNew') : t('rtChipAgo', { n: x.ago }))}</small></a>`).join('')}</div></div>` : ''}
    <footer class="rt-foot"><a class="text-link" href="#shop">${esc(t('rtGoShop'))} ›</a><span class="muted">${esc(t('rtKeep'))}</span></footer>
  </section>`;
}

/** Re-render every routine slot on the current page after a state change. */
export function refresh() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('.routine-slot').forEach(slot => { slot.innerHTML = card(slot.dataset.where || 'home'); });
}

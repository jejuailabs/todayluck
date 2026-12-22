// The composite AI report (#report/full). Collects only what the person actually left, marks what is still missing,
// builds the request for /api/reading (kind: 'fullReport') and holds the single payment adapter (startReportCheckout)
// a payment provider plugs into later — nothing is charged while REPORT_SKU.paid is false.
import { state, today, reading, entries } from './store.js';
import { cloud } from './cloud.js';
import { REPORT_SKU, reportEntitled } from './plans.js';
import { ELEMENTS, TYPES, stemElement, pillars, elementCounts, yearFlow } from './engine.js';
import { rarityInfo, isValidSub } from './types64.js';
import { lang } from './i18n.js';

const ORDER_KEY = 'todayluck-report-order';
const DAY = 864e5;

/** The report written this visit (kept in memory only; nothing extra is written to the local save). */
export const fullState = { status: 'idle', data: null, error: '' };
export const resetFullState = () => { fullState.status = 'idle'; fullState.data = null; fullState.error = ''; };

/** A report order saved on this device by the beta sheet, when there is one. */
export const reportOrder = () => { try { return JSON.parse(localStorage.getItem(ORDER_KEY) || 'null'); } catch { return null; } };
/** True when the account holds a pass that opens the full report (written by the future payment server). */
export const entitled = () => reportEntitled(cloud.pass);

/** The single payment adapter. Nothing is charged while REPORT_SKU.paid is false. */
export async function startReportCheckout({ uid = '' } = {}) {
  const order = { sku: REPORT_SKU.id, amount: REPORT_SKU.price, currency: REPORT_SKU.currency, uid, at: Date.now() };
  // --- Payment boundary -----------------------------------------------------------------------------
  // When a provider is connected (TossPayments / PortOne / KakaoPay), create the order on the server and hand
  // over here, e.g.  if (REPORT_SKU.paid) return window.TODAYLUCK_PAY.checkout(order);
  // Never charge on the client or mark paid without the server confirmation.
  if (REPORT_SKU.paid && typeof window !== 'undefined' && typeof window.TODAYLUCK_PAY?.checkout === 'function') return window.TODAYLUCK_PAY.checkout(order);
  try { localStorage.setItem(ORDER_KEY, JSON.stringify(order)); } catch {}
  return { status: 'preview', paid: false, amount: REPORT_SKU.price, currency: REPORT_SKU.currency, order };
}

const photoText = r => r ? [r.title, (r.keywords || []).join(', '), r.summary, r.advice].filter(Boolean).join(' / ') : '';
const withinDays = (date, days, base) => { const d = (Date.parse(base) - Date.parse(date)) / DAY; return d >= 0 && d < days; };

/** Everything the report page shows and the API request carries, read from the real saves only. */
export function reportFacts() {
  const p = state.profile, day = today(), year = +day.slice(0, 4), month = +day.slice(5, 7), has = {};
  // 1. four pillars and the five elements
  let saju = null;
  if (p.birth) { const x = pillars(p.birth, p.time, p.zone), el = stemElement(x.day[0]), counts = elementCounts(x); saju = { pillars: x, el, counts, total: counts.reduce((a, b) => a + b, 0) }; }
  has.saju = !!saju;
  // 2. this year's twelve solar months
  let flow = null;
  if (saju) { const list = yearFlow(p, year), cur = list.find(m => m.month === month) || list[0]; flow = { year, list, cur }; }
  has.year = !!flow;
  // 3. 16 vibe + the two 64-type detail traits
  const type = Object.hasOwn(TYPES, p.type || '') ? p.type : '';
  const sub = isValidSub(p.sub || '') ? p.sub : '';
  const rar = type && sub ? rarityInfo(type, sub) : null;
  has.type = !!type; has.sub = !!rar;
  // 4. AI palm / face readings (text only; the photo itself is never kept)
  const palm = state.palm?.reading || null, face = state.face?.reading || null;
  has.palm = !!palm; has.face = !!face; has.photo = has.palm || has.face;
  // 5. what the last 30 days leave behind: tarot, spreads, moods, daily plays
  const dates = Object.keys(state.days).filter(d => withinDays(d, 30, day));
  let drawn = 0, tarot = 0, spreads = 0, moodDays = 0, moodSum = 0, records = 0, energyDays = 0; const energySum = [0, 0, 0, 0, 0];
  for (const d of dates) {
    const x = state.days[d] || {}, done = x.done || {};
    if (Object.keys(done).length || x.mood || x.self || x.saju) records++;
    if (done.draw) drawn++;
    if (done.tarot) tarot++;
    spreads += entries(d, 'spreads').length;
    if (x.mood) { moodDays++; moodSum += x.mood; }
    if (Array.isArray(x.energy) && x.energy.length === 5) { energyDays++; x.energy.forEach((n, i) => { energySum[i] += Number(n) || 0; }); }
  }
  const recent = { records, drawn, tarot, spreads, moodDays, moodAvg: moodDays ? Math.round(moodSum / moodDays * 10) / 10 : 0, topEl: energyDays ? ELEMENTS[energySum.indexOf(Math.max(...energySum))] : '' };
  has.recent = records > 0 || tarot > 0 || spreads > 0;
  // 4 chapters need some data; "plan" can always be written
  const chapters = ['core', 'year', 'signs', 'pattern', 'plan'].filter(k => ({ core: has.saju || has.type, year: has.year, signs: has.photo, pattern: has.recent, plan: true }[k]));
  return { p, day, year, month, saju, flow, type, sub, rar, palm, face, recent, has, chapters };
}

/** The request body for POST /api/reading { kind: 'fullReport' }. No name and no raw birth date are sent. */
export function reportPayload() {
  const f = reportFacts(), r = reading();
  return {
    kind: 'fullReport', lang, year: f.year,
    type: f.type, sub: f.sub, axes: Array.isArray(f.p.axes) ? f.p.axes.map(v => Math.round((Number(v) || 0) * 100) / 100) : [],
    me: f.saju ? ELEMENTS[f.saju.el] : '', counts: f.saju ? f.saju.counts : [],
    months: f.flow ? f.flow.list.map(m => ({ m: m.month, rel: m.rel, v: m.variant, link: m.link })) : [],
    chapters: f.chapters,
    mode: r.mode || '', tarot: Number.isInteger(r.tarot) ? r.tarot : -1,
    palm: photoText(f.palm).slice(0, 700), face: photoText(f.face).slice(0, 700),
    recent: { records: f.recent.records, tarot: f.recent.tarot, spreads: f.recent.spreads, moods: f.recent.moodDays, moodAvg: f.recent.moodAvg, top: f.recent.topEl },
  };
}

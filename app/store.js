// Everything the person made lives here first; the cloud module copies it up when they are signed in.
import { TYPES, axesFromType, legacyType, localDate, code, daily, streak, deviceZone } from './engine.js';
const KEY = 'todayluck-v8', OLD = 'todayluck-daily-play-v7';
const fresh = () => ({ v: 8, uid: '', at: 0, profile: { name: '', birth: '', time: '', zone: deviceZone(), type: '', sub: '', axes: [0, 0, 0, 0], seed: code(10) }, days: {}, dreams: [], tests: {}, palm: {}, face: {}, love: null, badges: {}, given: {}, invite: '', dirty: { main: false, days: {} } });
export const DATE = /^\d{4}-\d{2}-\d{2}$/;
const listeners = new Set();
export let state = load();

const LISTS = ['dreams', 'spreads', 'charms', 'tables'];
/** Same entry on two devices: a deletion wins, then the copy that already has an AI reading. */
function mergeList(a = [], b = []) { const m = new Map(); for (const x of [...a, ...b]) { const y = m.get(x.id); if (!y || x.del || (!y.del && (x.ai || '').length > (y.ai || '').length)) m.set(x.id, x); } return [...m.values()].slice(-12); }
/** Dreams used to live in one short list; they now belong to their day, so none is dropped. */
function moveDreams(s, list) { for (const x of list || []) { if (!DATE.test(x.date || '')) continue; const day = s.days[x.date] ||= { done: {} }; day.dreams = mergeList(day.dreams, [{ id: x.id, text: String(x.text || '').slice(0, 400) }]); day.u ||= 1; s.dirty.days[x.date] = Date.now(); s.dirty.main = Date.now(); } s.dreams = []; return s; }
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s?.v === 8) { const f = fresh(); return moveDreams({ ...f, ...s, profile: { ...f.profile, ...s.profile }, dirty: { main: !!s.dirty?.main, days: s.dirty?.days || {} } }, s.dreams); } } catch {}
  const s = fresh();
  try { // one-time move from the earlier prototype
    const old = JSON.parse(localStorage.getItem(OLD) || 'null'), type = legacyType(old?.profile?.mbti);
    if (old?.profile && (old.profile.birth || Object.keys(old.records || {}).length || Object.keys(old.completed || {}).length)) {
      Object.assign(s.profile, { name: String(old.profile.name || '').slice(0, 20), birth: DATE.test(old.profile.birth) ? old.profile.birth : '', time: old.profile.time || '', type, axes: axesFromType(type) });
      for (const k of Object.keys(old.completed || {})) { const [date, kind] = k.split('/'); if (DATE.test(date) && kind) { s.days[date] ||= { done: {} }; s.days[date].done[kind] = 1; } }
    }
  } catch {}
  return s;
}
function write() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
export const onChange = fn => listeners.add(fn);
const emit = () => listeners.forEach(fn => fn());
export function touch(date) { // date given: only that day changed
  if (date) state.dirty.days[date] = Date.now(); else { state.at = Date.now(); state.dirty.main = Date.now(); }
  write(); emit();
}
export const saveQuiet = write;
export function replaceState(next) { state = { ...fresh(), ...next }; write(); }
export function wipe() { state = fresh(); try { localStorage.removeItem(OLD); localStorage.removeItem('todayluck-check'); } catch {} write(); }

export const today = () => localDate();
/** Once a play has shown something, the rest of the day keeps it, even if the profile changes later. */
export function reading(date = today()) { const d = daily(state.profile, date), s = state.days[date]; if (s) for (const k of ['mode', 'axes', 'energy', 'tarot', 'cookie', 'numbers', 'sub']) if (s[k] !== undefined) d[k] = s[k]; if (s?.energy) { d.top = s.energy.indexOf(Math.max(...s.energy)); d.lack = s.energy.indexOf(Math.min(...s.energy)); } return d; }
export const dayOf = date => state.days[date];
/** Past days are shown from what was saved then, so changing the profile later never rewrites them. */
export function mark(kind, data) {
  const d = data.date, day = state.days[d] ||= { done: {} };
  day.done ||= {}; day.done[kind] = 1; day.energy ??= data.energy;
  if (kind === 'tarot' || kind === 'draw') day.tarot ??= data.tarot; if (kind === 'cookie') day.cookie ??= data.cookie; if (kind === 'numbers' && data.numbers) day.numbers = data.numbers; if (kind === 'draw' || kind === 'frequency') { day.mode ??= data.mode; day.axes ??= data.axes; day.type ??= data.type; if (data.sub && !day.sub) day.sub = data.sub; }
  day.u = Date.now(); touch(d); return badges();
}
/** Save the latest AI palm or face reading beside the hand-picked guide answers; the photo itself is never kept. */
export function setPhotoReading(kind, reading) { state[kind] = { ...state[kind], reading }; touch(); }
/** The measured love temperature & style (20 questions). Kept as one small object with its own timestamp. */
export function setLove(result) { state.love = result; touch(); }
/** Keep today's reading stable once the first play has fixed it. */
export function setDay(date, patch) { const day = state.days[date] ||= { done: {} }; Object.assign(day, patch, { u: Date.now() }); touch(date); return badges(); }
/** Add or update one dream or spread of a day. */
export function keep(date, list, item) { const day = state.days[date] ||= { done: {} }, all = day[list] ||= [], old = all.find(x => x.id === item.id); if (old) Object.assign(old, item); else day[list] = [...all, item].slice(-12); day.u = Date.now(); touch(date); }
export function forget(date, list, id) { const day = state.days[date]; if (!day?.[list]) return; day[list] = day[list].map(x => x.id === id ? { id, del: 1 } : x); day.u = Date.now(); touch(date); }
export const entries = (date, list) => (state.days[date]?.[list] || []).filter(x => !x.del);
export const keptDays = tab => Object.keys(state.days).filter(d => { const x = state.days[d], play = Object.keys(x.done || {}).length; return tab === 'draw' ? play : tab === 'tarot' ? x.done?.tarot || entries(d, 'spreads').length : tab === 'dream' ? entries(d, 'dreams').length : play || x.self || x.mood || x.note || x.q || x.saju || x.quest || LISTS.some(k => entries(d, k).length); }).sort().reverse();
export function setProfile(patch) { Object.assign(state.profile, patch); if (patch.type !== undefined && !patch.axes) state.profile.axes = axesFromType(TYPES[patch.type] ? patch.type : ''); touch(); }
export const isDone = (kind, date = today()) => !!state.days[date]?.done?.[kind];
export const playedDays = () => Object.keys(state.days).filter(d => Object.keys(state.days[d].done || {}).length).sort();
export const metTypes = () => { const m = {}; for (const d of playedDays()) { const x = state.days[d]; if (x.done.draw && x.mode) m[x.mode] = (m[x.mode] || 0) + 1; } return m; };
export const streakNow = () => streak(state.days, today());

let social = { answers: 0, friends: 0 };
export function setSocial(patch) { Object.assign(social, patch); return badges(); }
/** Returns badge ids earned just now. */
export function badges() {
  const p = playedDays(), n = streakNow(), met = Object.keys(metTypes()).length, won = [], add = (id, ok) => { if (ok && !state.badges[id]) { state.badges[id] = today(); won.push(id); } };
  add('first', p.some(d => state.days[d].done.draw)); add('full', p.some(d => Object.keys(state.days[d].done).length >= 5)); add('s3', n >= 3); add('s7', n >= 7); add('s30', n >= 30); add('vibes8', met >= 8); add('vibes16', met >= 16);
  add('mood7', Object.values(state.days).filter(d => d.mood).length >= 7); add('peer3', social.answers >= 3); add('friend3', social.friends >= 3);
  if (won.length) touch(); return won;
}
/** Union of two copies of the same person's data. Newer wins for single values; plays are never lost. */
export function mergeDay(a = {}, b = {}) { const [old, neu] = (a.u || 0) > (b.u || 0) ? [b, a] : [a, b]; const out = { ...old, ...neu, done: { ...old.done, ...neu.done } }; for (const k of LISTS) if (old[k] || neu[k]) out[k] = mergeList(old[k], neu[k]); return out; }
export function mergeMain(remote) {
  const newer = (remote.at || 0) >= (state.at || 0), pick = (a, b) => ({ ...(newer ? a : b), ...(newer ? b : a) });
  const p = pick(state.profile, remote.profile || {}); for (const k of ['name', 'birth', 'time', 'type']) if (!p[k]) p[k] = state.profile[k] || remote.profile?.[k] || '';
  if (!p.axes?.some(Boolean)) p.axes = [state.profile.axes, remote.profile?.axes].find(x => x?.some(Boolean)) || [0, 0, 0, 0];
  if (!/^[AO][HC]$/.test(p.sub || '')) p.sub = [state.profile.sub, remote.profile?.sub].find(x => /^[AO][HC]$/.test(x || '')) || ''; // 64-type detail traits: keep the one that exists
  if (remote.profile?.seed) p.seed = remote.profile.seed; // the account keeps one seed so every device agrees
  moveDreams(state, remote.dreams);
  const rl = remote.love || null, sl = state.love || null, love = !sl ? rl : !rl ? sl : ((rl.at || 0) > (sl.at || 0) ? rl : sl);
  Object.assign(state, { profile: p, tests: pick(state.tests, remote.tests || {}), palm: pick(state.palm, remote.palm || {}), face: pick(state.face, remote.face || {}), love: love || null, badges: { ...remote.badges, ...state.badges }, given: { ...remote.given, ...state.given }, invite: remote.invite || state.invite, at: Math.max(state.at || 0, remote.at || 0) });
}

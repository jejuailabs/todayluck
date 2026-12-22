// TODAYLUCK engine. Pure functions, no DOM: calendars and sky positions are computed, the reading rules are our own entertainment rules.
export const VERSION = 1;
export const AXES = [['O', 'I'], ['D', 'R'], ['H', 'L'], ['F', 'P']]; // Out/In, Dream/Real, Heart/Logic, Flow/Plan
export const TYPES = { FIZZ: 'ODHF', BEAM: 'ODHP', BOLT: 'ODLF', PEAK: 'ODLP', JAZZ: 'ORHF', NEST: 'ORHP', SURF: 'ORLF', HELM: 'ORLP', MOON: 'IDHF', LAKE: 'IDHP', NOVA: 'IDLF', MAZE: 'IDLP', MOSS: 'IRHF', LAMP: 'IRHP', DUNE: 'IRLF', ROCK: 'IRLP' };
export const TYPE_IDS = Object.keys(TYPES);
const BY_CODE = Object.fromEntries(TYPE_IDS.map(id => [TYPES[id], id]));
export const TYPE_COLOR = { FIZZ: '#f45f53', BEAM: '#243ed3', BOLT: '#c8f832', PEAK: '#cdbfe8', JAZZ: '#f45f53', NEST: '#f7d774', SURF: '#243ed3', HELM: '#c8f832', MOON: '#141953', LAKE: '#cdbfe8', NOVA: '#141953', MAZE: '#f7d774', MOSS: '#b9cfa9', LAMP: '#cdbfe8', DUNE: '#f7d774', ROCK: '#f45f53' };
export const ELEMENTS = ['wood', 'fire', 'earth', 'metal', 'water'];
export const ELEMENT_COLOR = { wood: '#4fae5b', fire: '#f45f53', earth: '#e3b23c', metal: '#a9adbd', water: '#243ed3' };
export const RITUAL_ELEMENT = { draw: 'fire', cookie: 'earth', tarot: 'water', frequency: 'metal', numbers: 'wood' };
export const STEMS = [...'甲乙丙丁戊己庚辛壬癸'], BRANCHES = [...'子丑寅卯辰巳午未申酉戌亥'];
export const BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4]; // element index of each branch (子丑寅…亥)

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mod = (a, n) => ((a % n) + n) % n, rad = Math.PI / 180;
export function hash(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }
export function rng(seed) { let a = hash(String(seed)); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (n, seed) => hash(seed) % n;

// ---------------------------------------------------------------- types
export const codeOf = id => TYPES[id] || null;
export function typeFromAxes(v, fallback) { const f = fallback ? TYPES[fallback] : 'ODHF'; return BY_CODE[AXES.map(([a, b], i) => Math.abs(v[i]) < 1e-9 ? f[i] : v[i] > 0 ? a : b).join('')]; }
export const axesFromType = (id, k = .6) => TYPES[id] ? [...TYPES[id]].map((c, i) => c === AXES[i][0] ? k : -k) : [0, 0, 0, 0];
/** Old saves kept a four-letter code; translate it once to our own types. */
export const legacyType = t => /^[EI][NS][FT][PJ]$/.test(t || '') ? BY_CODE[{ E: 'O', I: 'I' }[t[0]] + { N: 'D', S: 'R' }[t[1]] + { F: 'H', T: 'L' }[t[2]] + { P: 'F', J: 'P' }[t[3]]] : '';
// 12 statements, three per axis; sign says which end agreeing points to.
export const QUIZ = [[0, 1], [1, 1], [2, 1], [3, 1], [0, -1], [1, -1], [2, -1], [3, -1], [0, 1], [1, 1], [2, 1], [3, -1]];
/** How the person answering knows me, and the picture for it. */
export const RELS = { bestie: '💛', friend: '🎒', lover: '💘', family: '🏠', work: '💼', new: '👋' };
/** answers: 1..5 per statement */
export function scoreQuiz(answers) { const s = [0, 0, 0, 0], n = [0, 0, 0, 0]; QUIZ.forEach(([ax, sign], i) => { const a = Number(answers[i]); if (!(a >= 1 && a <= 5)) return; s[ax] += (a - 3) / 2 * sign; n[ax]++; }); return s.map((x, i) => n[i] ? Math.round(x / n[i] * 100) / 100 : 0); }

// ---- Daily 12, Detailed 48, Deep 120. Items 0-119 are facet * 5 + column; facet / 6 is the axis. ----
const LETTER = { O: 'E', I: 'I', D: 'N', R: 'S', H: 'F', L: 'T', F: 'P', P: 'J' };
export const letters = id => TYPES[id] ? [...TYPES[id]].map(c => LETTER[c]).join('') : '';
export const itemSign = id => { const f = Math.floor(id / 5), j = id % 5; return j === 4 ? (f % 2 ? -1 : 1) : j % 2 ? -1 : 1; };
const weave = js => js.flatMap((_, k) => [0, 1, 2, 3, 4, 5].flatMap(r => [0, 1, 2, 3].map(ax => (ax * 6 + r) * 5 + js[(k + r + ax) % js.length])));
export const CORE = weave([0, 1]), REST = weave([2, 3, 4]);
const mean = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0, r2 = x => Math.round(x * 100) / 100;
/** answers: 120 characters, '1'-'5' or '0' when unanswered */
export function scoreCheck(answers) {
  const at = id => Number(answers[id]) || 0, v = id => (at(id) - 3) / 2 * itemSign(id), ids = [...Array(120).keys()].filter(at), facets = Array.from({ length: 24 }, (_, f) => r2(mean(ids.filter(i => Math.floor(i / 5) === f).map(v)))), gaps = [];
  for (let f = 0; f < 24; f++) for (const [a, b] of [[0, 1], [2, 3]]) if (at(f * 5 + a) && at(f * 5 + b)) gaps.push(Math.abs(v(f * 5 + a) - v(f * 5 + b)));
  const gap = mean(gaps); return { axes: [0, 1, 2, 3].map(ax => r2(mean(facets.slice(ax * 6, ax * 6 + 6)))), facets, deep: REST.every(at), core: CORE.every(at), steady: gap < .5 ? 2 : gap < .75 ? 1 : 0 };
}
/** Twelve of the 24 daily lines: three per axis, always from both sides. Ids are axis * 6 + column; odd columns point right. */
export function dailyItems(date) { const r = rng(date + '/check'), out = []; for (let ax = 0; ax < 4; ax++) { const side = [[0, 2, 4], [1, 3, 5]].map(l => l.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])), two = r() < .5 ? 0 : 1; out.push(...[side[two][0], side[1 - two][0], side[two][1]].map(c => ax * 6 + c)); } return [0, 1, 2].flatMap(k => [0, 1, 2, 3].map(ax => out[ax * 3 + k])); }
export function scoreDaily(a) { return [0, 1, 2, 3].map(ax => { const s = [[], []]; for (let c = 0; c < 6; c++) { const n = Number(a[ax * 6 + c]); if (n) s[c % 2].push((n - 3) / 2 * (c % 2 ? -1 : 1)); } return r2(mean(s.filter(x => x.length).map(mean))); }); }
/** The trait closest to the middle, when it is close enough to colour the type. side 0 leans left, 1 right. */
export function nuance(axes) { if (!axes?.some(Boolean)) return null; const i = axes.reduce((m, x, k) => Math.abs(x) < Math.abs(axes[m]) ? k : m, 0); return Math.abs(axes[i]) < .2 ? { axis: i, side: axes[i] < 0 ? 0 : 1 } : null; }
export const averageAxes = list => [0, 1, 2, 3].map(i => list.length ? list.reduce((s, a) => s + (Number(a[i]) || 0), 0) / list.length : 0);
export function similarity(a, b) { return Math.round(100 * (1 - a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0) / 8)); }

// ---------------------------------------------------------------- sky
export function jdn(y, m, d) { const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; }
const deltaT = y => y < 1955 ? 30 : y < 2005 ? 30 + (y - 1955) * .7 : 65 + (y - 2005) * .35; // seconds, good enough for solar terms
export function sunLongitude(jd) {
  const T = (jd - 2451545) / 36525, L = 280.46646 + 36000.76983 * T + .0003032 * T * T, M = (357.52911 + 35999.05029 * T - .0001537 * T * T) * rad;
  const C = (1.914602 - .004817 * T) * Math.sin(M) + (.019993 - .000101 * T) * Math.sin(2 * M) + .000289 * Math.sin(3 * M);
  return mod(L + C - .00569 - .00478 * Math.sin((125.04 - 1934.136 * T) * rad), 360);
}
export function moonLongitude(jd) {
  const T = (jd - 2451545) / 36525, L = 218.3164477 + 481267.88123421 * T, D = (297.8501921 + 445267.1114034 * T) * rad, M = (357.5291092 + 35999.0502909 * T) * rad, P = (134.9633964 + 477198.8675055 * T) * rad, F = (93.272095 + 483202.0175233 * T) * rad, s = Math.sin;
  return mod(L + 6.288774 * s(P) + 1.274027 * s(2 * D - P) + .658314 * s(2 * D) + .213618 * s(2 * P) - .185116 * s(M) - .114332 * s(2 * F) + .058793 * s(2 * D - 2 * P) + .057066 * s(2 * D - M - P) + .053322 * s(2 * D + P) + .045758 * s(2 * D - M) - .040923 * s(M - P) - .03472 * s(D) - .030383 * s(M + P), 360);
}
/** Offset in minutes of an IANA zone at an instant. */
export function zoneOffset(tz, ms) { try { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(ms)).map(x => [x.type, x.value])); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000) / 60000); } catch { return 540; } }
function instant(date, time, tz) { const [y, m, d] = date.split('-').map(Number), [h, mi] = (time || '12:00').split(':').map(Number), local = Date.UTC(y, m - 1, d, h, mi); let off = zoneOffset(tz, local); off = zoneOffset(tz, local - off * 60000); return { ms: local - off * 60000, off }; }
export const deviceZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Seoul'; } catch { return 'Asia/Seoul'; } };
const jdOf = (ms, y) => ms / 86400000 + 2440587.5 + deltaT(y) / 86400;

// ---------------------------------------------------------------- four pillars
/** date 'YYYY-MM-DD' in the local civil calendar. Year turns at the start of spring, months at the solar terms. */
export function pillars(date, time, tz = 'Asia/Seoul') {
  const [y, m, d] = date.split('-').map(Number), at = instant(date, time, tz), lon = sunLongitude(jdOf(at.ms, y));
  const year = (m <= 2 && lon < 315 && lon > 200) ? y - 1 : y, ys = mod(year - 4, 10), yb = mod(year - 4, 12);
  const mi = Math.floor(mod(lon - 315, 360) / 30), ms = mod(ys % 5 * 2 + 2 + mi, 10), mb = mod(mi + 2, 12);
  const day = mod(jdn(y, m, d) + 49, 60), out = { year: [ys, yb], month: [ms, mb], day: [day % 10, day % 12], hour: null, lon };
  if (time) { // daylight saving is taken back out; 23:xx keeps the date but uses the next day's hour stem
    let std = at.off; if (tz === 'Asia/Seoul' && at.off === 600) std = 540; else if (tz !== 'Asia/Seoul') std = Math.min(at.off, zoneOffset(tz, Date.UTC(y, 0, 1)), zoneOffset(tz, Date.UTC(y, 6, 1)));
    const [h, mm] = time.split(':').map(Number), mins = h * 60 + mm - clamp(at.off - std, 0, 60), hb = mod(Math.floor((mins + 60) / 120), 12), late = mins >= 1380 ? 1 : 0;
    out.hour = [mod((day % 10 + late) % 5 * 2 + hb, 10), hb];
  }
  return out;
}
export const pillarText = p => p ? STEMS[p[0]] + BRANCHES[p[1]] : '';
export const stemElement = s => Math.floor(s / 2);
/** 0 same, 1 I create, 2 I control, 3 controls me, 4 creates me */
export const relation = (me, other) => [0, 1, 2, 3, 4][mod(other - me, 5)];
export function elementCounts(p) { const c = [0, 0, 0, 0, 0]; for (const q of [p.year, p.month, p.day, p.hour]) if (q) { c[stemElement(q[0])]++; c[BRANCH_EL[q[1]]]++; } return c; }
export function sunSign(date, time, tz) { if (!date) return -1; return Math.floor(sunLongitude(jdOf(instant(date, time, tz || 'Asia/Seoul').ms, +date.slice(0, 4))) / 30); } // 0 = Aries
export function animalOf(date) { // by lunar new year where the calendar is available
  if (!date) return -1; const [y, m, d] = date.split('-').map(Number); let year = y;
  try { const r = new Intl.DateTimeFormat('en-u-ca-chinese', { timeZone: 'UTC', year: 'numeric' }).formatToParts(new Date(Date.UTC(y, m - 1, d, 12))).find(p => p.type === 'relatedYear'); if (!r) throw 0; year = +r.value; } catch { if (pillars(date, '12:00').lon < 315 && m <= 2) year = y - 1; }
  return mod(year - 4, 12);
}
export function localDate(now = new Date()) { return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; }
export function addDays(date, n) { const [y, m, d] = date.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d + n)); return t.toISOString().slice(0, 10); }
export function moonPhase(date) { const ms = Date.parse(date + 'T12:00:00Z'), jd = jdOf(ms, +date.slice(0, 4)), moon = moonLongitude(jd), age = mod(moon - sunLongitude(jd), 360); return { age, index: Math.floor(mod(age + 22.5, 360) / 45), sign: Math.floor(moon / 30), light: Math.round((1 - Math.cos(age * rad)) * 50) }; }

// ---------------------------------------------------------------- the day
export function branchRelation(a, b) { // together, triad, clash, same, plain
  if (a === b) return 'same'; if (mod(a - b, 12) === 6) return 'clash'; if (mod(a + b, 12) === 1) return 'pair'; if (mod(a - b, 4) === 0) return 'triad'; return 'plain';
}
const BRANCH_SIGNAL = { pair: [.7, .1, .9, .2], triad: [.9, .4, .3, .3], clash: [-.8, .3, -.6, .8], same: [-.4, -.3, .2, -.6], plain: [0, -.2, 0, -.2] };
const SIGN_SIGNAL = [[.9, .3, -.1, .7], [-.4, -.9, .4, -.7], [.8, .6, -.6, .8], [-.7, .1, .9, -.1], [.9, .4, .5, -.1], [-.4, -.8, -.6, -.8], [.7, .2, .5, .2], [-.8, .3, .3, -.5], [.8, .9, -.1, .8], [-.4, -.7, -.7, -.9], [.3, .9, -.7, .3], [-.7, .8, .9, .7]];
export const TAROT_SIGNAL = [[.6, .8, .2, 1], [.7, .6, -.4, -.2], [-.9, .7, .4, -.2], [.4, -.4, .9, .3], [.3, -.7, -.7, -.9], [.1, -.6, .1, -.8], [.5, .2, 1, .2], [.9, -.1, -.5, -.6], [.2, -.2, .8, -.3], [-1, .4, -.2, -.4], [.4, .5, 0, .9], [-.1, -.5, -.9, -.7], [-.8, .6, .4, .7], [-.4, .3, -.5, .6], [-.2, -.1, .6, -.4], [.5, -.7, -.2, .6], [.4, .3, -.5, .9], [-.3, .9, .7, .3], [-.8, .9, .6, .6], [1, -.1, .6, .4], [.4, .4, -.2, -.3], [.6, .3, .5, -.2]];
// keep each table balanced so no type is favoured over a year
for (const table of [SIGN_SIGNAL, TAROT_SIGNAL]) for (let i = 0; i < 4; i++) { const mean = table.reduce((s, r) => s + r[i], 0) / table.length; for (const r of table) r[i] -= mean; }
{ const rows = [['pair', 1], ['triad', 2], ['clash', 1], ['same', 1], ['plain', 7]]; for (let i = 0; i < 4; i++) { const mean = rows.reduce((s, [k, n]) => s + BRANCH_SIGNAL[k][i] * n, 0) / 12; for (const [k] of rows) BRANCH_SIGNAL[k][i] -= mean; } }
export const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

/** Everything about one person on one date. Same input, same result, on every device. */
export function daily(profile, date) {
  const who = `${profile.seed || 'guest'}/${profile.birth || ''}`, key = `${date}/${who}`, zone = profile.zone || 'Asia/Seoul', today = pillars(date, '12:00', 'Asia/Seoul'), moon = moonPhase(date);
  const natal = profile.birth ? pillars(profile.birth, profile.time, zone) : null, hand = profile.pick || {}, animal = profile.birth ? animalOf(profile.birth) : hand.animal ?? -1, sign = profile.birth ? sunSign(profile.birth, profile.time, zone) : hand.sign ?? -1, tarot = pick(22, key + '/tarot'), jitter = rng(key + '/j');
  const base = profile.axes?.some(Boolean) ? profile.axes : axesFromType(profile.type), link = animal < 0 ? null : branchRelation(animal, today.day[1]);
  const parts = { animal: link ? BRANCH_SIGNAL[link] : null, zodiac: sign < 0 ? null : SIGN_SIGNAL[moon.sign].map((x, i) => x * .75 + SIGN_SIGNAL[sign][i] * .25), tarot: TAROT_SIGNAL[tarot] };
  const axes = [0, 1, 2, 3].map(i => Math.round(clamp(.34 * base[i] + .24 * (parts.animal?.[i] ?? 0) + .28 * (parts.zodiac?.[i] ?? 0) + .28 * parts.tarot[i] + (jitter() - .5) * .34, -1, 1) * 100) / 100);
  const me = natal ? stemElement(natal.day[0]) : pick(5, who + '/el'), rel = relation(me, stemElement(today.day[0])), variant = pick(3, key + '/v');
  const mix = [0, 0, 0, 0, 0]; if (natal) elementCounts(natal).forEach((n, i) => { mix[i] += n * .6; }); elementCounts({ ...today, hour: null }).forEach((n, i) => { mix[i] += n; }); mix[stemElement(today.day[0])] += 1.5; const r = rng(key + '/mix'); for (let i = 0; i < 5; i++) mix[i] += .4 + r() * .8;
  const total = mix.reduce((a, b) => a + b, 0), energy = mix.map(x => Math.round(x / total * 100)), lack = energy.indexOf(Math.min(...energy)), top = energy.indexOf(Math.max(...energy));
  const st = rng(key + '/stars'), boost = { pair: 1, triad: .7, same: .2, plain: 0, clash: -.6 }[link || 'plain'], star = add => clamp(Math.round(2.1 + st() * 2.2 + boost * .6 + add), 1, 5);
  const stars = { love: star([0, .7, .3, 0, .4][rel]), work: star([.2, .3, .2, .7, .4][rel]), money: star([-.2, .4, .9, 0, .1][rel]), body: star([.5, 0, 0, -.4, .7][rel]) };
  const numbers = new Set(), nr = rng(key + '/n'); while (numbers.size < 6) numbers.add(1 + Math.floor(nr() * 45));
  return { v: VERSION, date, type: profile.type || '', sub: /^[AO][HC]$/.test(profile.sub || '') ? profile.sub : '', mode: typeFromAxes(axes, profile.type), axes, parts, animal, sign, link, moon, tarot, rel, variant, me, energy, top, lack, stars, numbers: [...numbers].sort((a, b) => a - b), cookie: pick(1e6, key + '/cookie'), question: pick(1e6, date + '/q'), pillar: today.day, hasBirth: !!natal };
}
/** Twelve solar months of one year against the birth day stem. */
export function yearFlow(profile, year) { const natal = pillars(profile.birth, profile.time, profile.zone), me = stemElement(natal.day[0]); return Array.from({ length: 12 }, (_, i) => { const m = i + 1, p = pillars(`${year}-${String(m).padStart(2, '0')}-18`, '12:00', 'Asia/Seoul').month; return { month: m, pillar: p, rel: relation(me, stemElement(p[0])), link: branchRelation(natal.day[1], p[1]), variant: pick(2, `${year}/${m}/${profile.birth}`) }; }); }
/** Symmetric by construction: swapping the two people gives the same result. */
export function chemistry(a, b) {
  const same = a.axes.map((x, i) => x * b.axes[i] >= 0), sim = similarity(a.axes, b.axes); let el = null, elScore = 60;
  if (a.el >= 0 && b.el >= 0) { const d = Math.min(mod(a.el - b.el, 5), mod(b.el - a.el, 5)); el = ['same', 'feed', 'spark'][d]; elScore = [72, 92, 58][d]; }
  const mixBonus = [58, 74, 88, 92, 80][same.filter(Boolean).length];
  return { score: Math.round(clamp(sim * .3 + elScore * .35 + mixBonus * .35, 1, 99)), same, el, sim };
}
export function streak(days, today) { let d = days[today]?.done && Object.keys(days[today].done).length ? today : addDays(today, -1), n = 0; while (days[d]?.done && Object.keys(days[d].done).length) { n++; d = addDays(d, -1); } return n; }
export const code = (n = 12) => { const abc = 'abcdefghjkmnpqrstuvwxyz23456789', b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => abc[x % abc.length]).join(''); };

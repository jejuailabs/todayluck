// "Today's vibe map": everyone who chose to appear today, seen from the region I picked. No names, no device positions.
import { t, L, lang, typeName, coded } from './i18n.js';
import { state, today, reading, isDone, dayOf } from './store.js';
import { TYPE_IDS, ELEMENTS, ELEMENT_COLOR, TYPE_COLOR, letters } from './engine.js';
import { PLACES, between, roundKm, project } from './places.js';
import { luck, sign, tierOf } from './luck.js';
import { cloud, member } from './cloud.js';
import { JOBS, feeder } from './work.js';

const arrow = '<span aria-hidden="true">→</span>';
const btn = (text, action, cls = 'secondary-button small-button', extra = '') => `<button type="button" class="${cls}" data-action="${action}" ${extra}>${text}</button>`;
export const mySky = () => state.profile.sky || {};
const myPlace = () => PLACES[mySky().p];

// ---------------------------------------------------------------- data
let got = { date: '', at: 0, people: null, fail: false }, loading = null;
/** Resolves true when the list on screen should be drawn again. */
export function load() {
  const d = today(); if (got.date === d && Date.now() - got.at < (got.fail ? 20000 : 3e5)) return Promise.resolve(false);
  return loading ||= fetch(`/api/sky?d=${d}`).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status))).then(x => { got = { date: d, at: Date.now(), people: x.people.filter(p => PLACES[p.p] && L.types[p.m]).map(p => ({ ...p, e: p.e ?? p.v.indexOf(Math.max(...p.v)) })), fail: false }; return true; }, () => { got = { date: d, at: Date.now(), people: got.date === d ? got.people : null, fail: true }; return true; }).finally(() => { loading = null; });
}
export function myLuck() { const d = today(); if (!isDone('draw')) return null; const r = reading(d), x = luck(r, Object.keys(dayOf(d).done).length, state.profile.seed); return { m: r.mode, axes: r.axes, e: r.top, j: mySky().job && JOBS[state.profile.job] ? state.profile.job : '', v: x.stats, s: x.score, mine: true, id: 'me', p: mySky().p, n: mySky().n }; }
const others = () => (got.date === today() && got.people || []).filter(x => x.id !== cloud.sky).map(x => { const me = myPlace(); return me ? { ...x, way: between(me, PLACES[x.p]) } : x; });
const shown = () => mySky().on && cloud.user && !cloud.user.isAnonymous;
const everyone = () => { const me = myLuck(); return [...others(), ...(me && shown() && PLACES[me.p] ? [me] : [])]; };
const byScore = (a, b) => b.s - a.s || (a.id < b.id ? -1 : 1), byWay = (a, b) => (a.way?.km ?? 0) - (b.way?.km ?? 0) || byScore(a, b);

const dot = e => `<img class="el-orb-img tiny" src="daily-play/assets/element/${ELEMENTS[e]}.webp" alt="${L.elements[ELEMENTS[e]]}" loading="lazy">`, elName = e => L.elements[ELEMENTS[e]];
const bond = (a, b) => (b - a + 5) % 5; // 0 same, 1 I lift, 2 I refine, 3 refines me, 4 lifts me
/** People close enough to meet: the same province, or within 50 km. */
const close = x => x.mine || (x.way && (x.way.km <= 50 || PLACES[x.p].group === myPlace()?.group));
export const nearest = e => myPlace() ? others().filter(x => x.e === e && x.way).sort(byWay)[0] : null;
export const whereText = x => wayText(x);

// ---------------------------------------------------------------- words
const alias = x => x.mine ? t('meHere') : `${typeName(x.m)} #${String(x.n).padStart(3, '0')}`;
const markOf = x => sign({ mode: x.m, stats: x.v, score: x.s });
const grade = s => `${L.sky.tiers[tierOf(s)]} ${s}`;
const country = cc => { try { return new Intl.DisplayNames([lang === 'zh' ? 'zh-CN' : lang], { type: 'region' }).of(cc); } catch { return cc; } };
const groupName = g => PLACES[g] ? (lang === 'ko' ? '' : `${country('KR')} · `) + PLACES[g].names[lang] : country(g);
export function placeName(id, short) { const p = PLACES[id]; if (!p) return ''; if (p.cc === 'KR') return p.whole ? p.names[lang] : `${PLACES[p.group].names[lang]} ${p.names[lang]}`; return short || ['HK', 'MO', 'SG'].includes(p.cc) ? p.names[lang] : `${country(p.cc)} ${p.names[lang]}`; }
const num = n => n.toLocaleString({ ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN' }[lang]);
function wayText(x) {
  const me = myPlace(), p = PLACES[x.p]; if (x.mine || !me || !x.way) return placeName(x.p, true); if (p.id === me.id) return t('here'); if (sameArea(x)) return t('hereWide');
  return t('away', { d: L.sky.dirs[Math.round(x.way.deg / 45) % 8], n: num(roundKm(x.way.km)) });
}
const sameArea = x => { const me = myPlace(), p = PLACES[x.p]; return !!me && p.group === me.group && p.cc === 'KR' && !!(p.whole || me.whole); };
const pointed = x => x.way && x.way.km >= .5 && !sameArea(x) ? `<i class="way" style="transform:rotate(${Math.round(x.way.deg)}deg)" aria-hidden="true">↑</i>` : '';
export function row(x, no = 0) { const top = x.v.indexOf(Math.max(...x.v)); return `<button type="button" class="person ${x.mine ? 'me' : ''}" data-person="${x.id}">${no ? `<em>${no}</em>` : ''}${markOf(x)}<span class="who"><b>${alias(x)}</b><small><strong>${grade(x.s)}</strong> · ${letters(x.m)} ${dot(x.e)}${x.j ? ` ${L.flow.jobs[x.j][0]}` : ''}<i> · ${L.sky.stats[top]} ${x.v[top]}</i></small></span><span class="where">${pointed(x)}${wayText(x)}</span></button>`; }
const bars = (v, mine) => `<div class="luck-bars">${v.map((n, i) => `<div><span>${L.sky.stats[i]}</span><i role="img" aria-label="${n}"><u style="width:${n}%;background:${ELEMENT_COLOR[ELEMENTS[i]]}"></u>${mine ? `<s style="left:${mine[i]}%"></s>` : ''}</i><b>${n}</b></div>`).join('')}</div>`;

// ---------------------------------------------------------------- home
function radar(list) {
  const far = Math.max(20, ...list.map(x => x.way.km)), used = {};
  return `<div class="radar"><svg viewBox="0 0 200 200" aria-hidden="true">${[30, 60, 90].map(r => `<circle cx="100" cy="100" r="${r}"/>`).join('')}<path d="M100 6V194M6 100H194"/></svg><i class="sweep" aria-hidden="true"></i><b class="centre">${t('meHere')}</b>${list.map((x, i) => { const r = x.way.km < .5 ? 27 : 34 + Math.log1p(x.way.km) / Math.log1p(far) * 52, key = x.p, k = used[key] = (used[key] ?? -1) + 1, deg = (x.way.km < .5 ? 40 : x.way.deg) + k * (x.way.km < .5 ? 72 : 24), a = deg * Math.PI / 180; return `<span style="left:${(50 + r * Math.sin(a) / 2).toFixed(1)}%;top:${(50 - r * Math.cos(a) / 2).toFixed(1)}%;animation-delay:${i * .12}s">${markOf(x)}</span>`; }).join('')}</div>`;
}
const status = list => got.fail && !got.people ? `<p class="muted">${t('skyFail')}</p>` : !got.people || got.date !== today() ? `<p class="muted sky-wait">${t('loading')}</p>` : list.length ? '' : `<p>${t(shown() && myLuck() ? 'skyAlone' : 'skyEmpty')}</p>`;
export function homeCard() {
  const me = myPlace(), all = others(), list = [...all].sort(me ? byWay : byScore).slice(0, 5), mine = myLuck(), wait = status(all);
  return `<section class="card sky-card"><header><h2>${t(me || !list.length ? 'skyNear' : 'skyTop')}</h2>${all.length ? `<small>${t('skyCount', { n: everyone().length })}</small>` : ''}</header>${giftLine()}<div class="sky-home ${me && list.length ? '' : 'plain'}">${me && list.length ? radar(list) : ''}<div>${wait || `<div class="people">${list.map(x => row(x)).join('')}</div>`}${me ? '' : `<p class="muted place-hint">${t('placeNeed')}</p>`}</div></div>
    ${mine ? `<a class="my-line" href="#sky">${markOf(mine)}<span>${t('myLuck')}<b>${grade(mine.s)}</b></span><i aria-hidden="true">›</i></a>` : ''}<div class="button-row">${me ? '' : btn(t('placeSet'), 'place', 'primary-button small-button')}<a class="${me ? 'primary-button' : 'secondary-button'} small-button" href="#sky">${t('skyMore')} ${arrow}</a></div></section>`;
}

// ---------------------------------------------------------------- page
/** One person per element from the people close by. An empty seat can be called for. */
function team() {
  const me = myLuck(), list = everyone().filter(close).sort(byWay); if (!myPlace() || !me) return ''; const seat = [0, 1, 2, 3, 4].map(e => e === me.e ? me : list.find(x => x.e === e && !x.mine)), open = seat.findIndex(x => !x);
  return `<section class="card team"><h2>${t('tmTitle')}</h2><p>${t(open < 0 ? 'tmFull' : 'tmLead')}</p><div class="team-row ${open < 0 ? 'full' : ''}">${seat.map((x, e) => x ? `<button type="button" data-person="${x.id}">${dot(e)}${markOf(x)}<b>${x.mine ? t('meHere') : typeName(x.m)}</b><small>${L.flow.roles[e]}</small></button>` : `<button type="button" class="empty" data-action="call" data-el="${e}">${dot(e)}<i>?</i><b>${elName(e)}</b><small>${L.flow.roles[e]}</small></button>`).join('')}</div>${open < 0 ? '' : `<p class="muted">${t('tmNeed', { x: seat.map((x, e) => x ? '' : elName(e)).filter(Boolean).join(', ') })}</p>`}<div class="button-row">${open < 0 ? '' : btn(t('tmCall'), 'call', 'primary-button small-button', `data-el="${open}"`)}${btn(t('guCall'), 'match')}</div></section>`;
}
/** Energy other people on the map sent me today. */
export function giftLine() {
  const d = today(), list = (cloud.gifts || []).filter(g => g.date === d); if (!list.length) return '';
  return `<div class="gift-line"><b>${t('gfToday', { n: list.length })}</b>${list.slice(0, 5).map(g => { const x = others().find(p => p.id === g.from), both = cloud.gave?.[g.from] !== undefined; return `<button type="button" ${x ? `data-person="${x.id}"` : 'disabled'}>${dot(g.el)}<span>${t('gfGot', { n: x ? alias(x) : t('gfSome'), x: elName(g.el) })}${both ? ` <strong>${t('gfBoth')}</strong>` : ''}</span></button>`; }).join('')}</div>`;
}
/** Everything there is to play today: done ones show their result, the rest stay gray and lead straight to the play. */
const PLAYS = [['draw', 'printer'], ['frequency', 'radio'], ['cookie', 'cookie'], ['tarot', 'tarot'], ['numbers', 'numbers'], ['check', 'portrait-today']];
let seen = { date: '', done: null, new: [], at: 0 };
function todayPlays() {
  const d = today(), r = reading(d), self = dayOf(d)?.self, done = k => k === 'check' ? !!self : isDone(k), had = seen.date === d ? seen.done : null, now = PLAYS.map(x => x[0]).filter(done), added = had ? now.filter(k => !had.includes(k)) : [];
  seen = added.length || Date.now() - seen.at > 2500 ? { date: d, done: now, new: added, at: Date.now() } : { ...seen, date: d, done: now };
  const line = { draw: () => `${letters(r.mode)} ${typeName(r.mode)}`, frequency: () => L.rel[r.rel].t[r.variant], cookie: () => L.cookies[r.cookie % L.cookies.length], tarot: () => L.tarot[r.tarot][0], numbers: () => r.numbers.join(' · '), check: () => `${letters(self.type)} ${typeName(self.type)}` };
  return `<section class="card plays"><h2>${t('fillTitle')} <span>${now.length} / ${PLAYS.length}</span></h2><p>${t(now.length === PLAYS.length ? 'fillAll' : 'fillLead')}</p><div class="play-grid">${PLAYS.map(([k, pic]) => { const ok = done(k), name = k === 'check' ? t('c12') : t(k + 'Short'); return `<a href="#${k === 'check' ? 'quiz/daily' : k}" class="play ${ok ? 'on' : 'todo'} ${seen.new.includes(k) ? 'fresh' : ''}"><img src="daily-play/assets/${pic}.webp" alt=""><b>${name}</b>${ok ? `<span>${line[k]()}</span><i aria-label="${t('doneToday')}">✓</i>` : `<em>${t('fillTry')} ›</em>`}</a>`; }).join('')}</div></section>`;
}
const ways = { map: 'tabMap', place: 'tabPlace', el: 'tabEl', type: 'tabType', score: 'tabScore' };
function mine() {
  const me = myLuck(), s = mySky(), all = everyone(), rank = me && shown() ? [...all].sort(byScore).findIndex(x => x.mine) + 1 : 0;
  const line = !myPlace() ? `<p>${t('placeNeed')}</p>` : `<p><b>${t('placeNow', { x: placeName(s.p) })}</b><br><span class="muted">${t(!s.on ? 'shareOff' : !shown() ? 'shareLogin' : !me ? 'shareWait' : 'shareLive')}</span></p>`;
  return `<section class="card my-luck">${me ? `<div class="my-sign">${markOf(me)}<div><h2>${t('myLuck')}</h2><strong>${t('point', { n: me.s })}</strong><p class="code-chip">${L.sky.tiers[tierOf(me.s)]} · ${coded(me.m, me.axes)}</p>${rank && all.length > 1 ? `<p>${t('myRank', { n: rank, m: all.length })}</p>` : ''}</div></div><div>${bars(me.v)}<p class="muted">${t('luckPlay')} ${t('skyFun')}</p></div>` : `<a class="my-sign ghost" href="#draw" aria-label="${t('drawBtn')}">${sign({ mode: 'BOLT', stats: [50, 50, 50, 50, 50], score: 1 })}<div><h2>${t('myLuck')}</h2><strong>?</strong></div></a><div><p>${t('luckWait')}</p><a class="primary-button small-button" href="#draw">${t('drawBtn')} ${arrow}</a></div>`}
    <div class="my-place">${line}<div class="button-row">${btn(t(myPlace() ? 'placeChange' : 'placeSet'), 'place', myPlace() ? undefined : 'primary-button small-button')}${s.on && !shown() ? btn(t('logIn'), 'signin', 'primary-button small-button') : ''}${btn(t('signHow'), 'sign-how', 'text-link')}</div></div></section>`;
}
const group = (title, list, open, extra = '') => `<details class="card sky-group" ${open ? 'open' : ''}><summary>${extra}<b>${title}</b><span>${t('people', { n: list.length })} · ${t('average', { n: Math.round(list.reduce((a, x) => a + x.s, 0) / list.length) })}</span></summary><div class="people">${many(list)}</div></details>`;
const many = (list, n = 10, ranked) => `${list.slice(0, n).map((x, i) => row(x, ranked && i + 1)).join('')}${list.length > n ? `<details class="rest"><summary>${t('moreN', { n: list.length - n })}</summary>${list.slice(n).map((x, i) => row(x, ranked && n + i + 1)).join('')}</details>` : ''}`;
function grouped(list, key, order) { const m = new Map(); for (const x of list) { const k = key(x); m.has(k) ? m.get(k).push(x) : m.set(k, [x]); } return [...m].sort(order); }
export function page(tab) {
  const all = everyone(), wait = status(others()), size = (a, b) => b[1].length - a[1].length, home = myPlace()?.group; let body;
  if (tab === 'map') body = `<div class="sky-map" role="group" aria-label="${t('tabMap')}"><svg preserveAspectRatio="none" aria-hidden="true"></svg><div class="pins"></div><div class="map-tools">${btn('+', 'map-in', 'icon-button', `aria-label="${t('zoomIn')}"`)}${btn('−', 'map-out', 'icon-button', `aria-label="${t('zoomOut')}"`)}</div><div class="map-jump">${btn(t('mapNear'), 'map-near')}${btn(t('mapAll'), 'map-all')}</div></div><p class="muted map-note">${t('mapNote')}</p>${wait}`;
  else if (!all.length) body = `<div class="card">${wait}</div>`;
  else if (tab === 'place') body = grouped(all, x => PLACES[x.p].group, (a, b) => (b[0] === home) - (a[0] === home) || size(a, b)).map(([g, l], i) => group(groupName(g), l.sort(byWay), i < 2)).join('');
  else if (tab === 'el') { const e0 = myLuck()?.e; body = grouped(all, x => x.e, (a, b) => e0 === undefined ? a[0] - b[0] : [1, 2, 4, 3, 0][bond(e0, a[0])] - [1, 2, 4, 3, 0][bond(e0, b[0])]).map(([e, l], i) => group(`${elName(e)}${e0 === undefined ? '' : ` · ${L.flow.team[bond(e0, e)][0]}`}`, l.sort(byWay), i < 2, dot(e))).join(''); }
  else if (tab === 'type') body = grouped(all, x => x.m, (a, b) => size(a, b) || TYPE_IDS.indexOf(a[0]) - TYPE_IDS.indexOf(b[0])).map(([m, l], i) => group(`${letters(m)} · ${typeName(m)}`, l.sort(byScore), i < 2, `<i class="swatch" style="background:${TYPE_COLOR[m]}"></i>`)).join('');
  else body = grouped([...all].sort(byScore), x => tierOf(x.s), (a, b) => b[0] - a[0]).map(([k, l], i) => group(L.sky.tiers[k], l, i < 2)).join('');
  return `<section class="subpage sky-page"><h1 class="subpage-title">${t('skyTitle')}</h1><p class="subpage-lead">${t('skyLead')}${all.length ? ` ${t('skyCount', { n: all.length })}` : ''}</p>${mine()}${todayPlays()}${giftLine()}${team()}<div class="seg five">${Object.entries(ways).map(([k, v]) => `<button type="button" data-sky="${k}" aria-pressed="${k === tab}">${t(v)}</button>`).join('')}</div><div class="sky-body">${body}</div></section>`;
}

// ---------------------------------------------------------------- dialogs
export const find = id => everyone().find(x => x.id === id) || (id === 'me' ? myLuck() : null);
const gift = x => { const g = cloud.gave?.[x.id]; return g !== undefined ? `<p class="sent">${dot(g)} ${t('gfSent', { x: elName(g) })}${(cloud.gifts || []).some(y => y.from === x.id && y.date === today()) ? ` <strong>${t('gfBoth')}</strong>` : ''}</p>` : btn(`${dot(myLuck().e)} ${t('gfSend', { x: elName(myLuck().e) })}`, 'gift', 'primary-button small-button', `data-id="${x.id}"`); };
export function personBox(x) { const me = myLuck(); return `<div class="person-box">${markOf(x)}<h2 id="dialogTitle">${alias(x)}</h2><p class="code-chip">${L.sky.tiers[tierOf(x.s)]} ${t('point', { n: x.s })} · ${letters(x.m)}</p><p>${L.types[x.m][1]}</p><p class="muted">${placeName(x.p)}${x.mine || !x.way ? '' : ` · ${wayText(x)}`}</p>${me && !x.mine ? `<p class="legend"><s></s>${t('versus')}</p>` : ''}${x.j ? `<p>${t('jobWork')}: <b>${L.flow.jobs[x.j][0]}</b></p>` : ''}<p>${dot(x.e)} <b>${t('elToday', { x: elName(x.e) })}</b></p>${me && !x.mine ? `<div class="bond"><h3>${L.flow.team[bond(me.e, x.e)][0]}</h3><p>${L.flow.team[bond(me.e, x.e)][1]}</p>${gift(x)}</div>` : x.mine ? '' : `<p class="muted">${t('gfNeedDraw')}</p>`}${bars(x.v, x.mine ? null : me?.v)}<div class="button-row"><a class="secondary-button small-button" href="#type/${x.m}">${typeName(x.m)} ${arrow}</a></div></div>`; }
export const listBox = list => `<h2 id="dialogTitle">${new Set(list.map(x => x.p)).size === 1 ? placeName(list[0].p) : t('people', { n: list.length })}</h2><div class="people">${list.sort(byScore).slice(0, 60).map(x => row(x)).join('')}</div>`;
export const signBox = () => { const me = myLuck() || { m: 'BOLT', v: [58, 82, 44, 71, 63], s: 74 }; return `<h2 id="dialogTitle">${t('signHow')}</h2><div class="sign-how">${markOf(me)}<dl>${['signA', 'signB', 'signC', 'signD'].map(k => `<dt>${t(k)[0]}</dt><dd>${t(k)[1]}</dd>`).join('')}</dl></div>`; };
const areas = () => { const kr = Object.values(PLACES).filter(p => p.whole).map(p => [p.group, PLACES[p.group].names[lang]]), rest = [...new Set(Object.values(PLACES).filter(p => p.cc !== 'KR').map(p => p.cc))].map(c => [c, country(c)]).sort((a, b) => a[1].localeCompare(b[1], lang)), first = { ja: 'JP', zh: 'CN' }[lang]; rest.sort((a, b) => (b[0] === first) - (a[0] === first)); return [[country('KR'), kr], [null, rest]]; };
export const towns = (g, v) => Object.values(PLACES).filter(p => p.group === g).map(p => `<option value="${p.id}" ${p.id === v ? 'selected' : ''}>${p.whole ? t('placeWhole', { x: p.names[lang] }) : p.names[lang]}</option>`).join('');
export function placeFields() {
  const s = mySky(), g = PLACES[s.p]?.group || { ko: 'kr01', ja: 'JP', zh: 'CN' }[lang] || 'US', [[kr, list], [, rest]] = areas(), opt = ([v, n]) => `<option value="${v}" ${v === g ? 'selected' : ''}>${n}</option>`, a = `<optgroup label="${kr}">${list.map(opt).join('')}</optgroup>`, b = `<optgroup label="···">${rest.map(opt).join('')}</optgroup>`;
  return `<div class="form-grid"><label>${t('placeArea')}<select name="area">${lang === 'ko' ? a + b : b + a}</select></label><label>${t('placeTown')}<select name="place">${towns(g, s.p)}</select></label></div><label class="check"><input type="checkbox" name="on" ${s.on ? 'checked' : ''}><span><b>${t('shareOn')}</b>${t('shareNote', { x: `${typeName(state.profile.type || 'BOLT')} #042` })}</span></label>${JOBS[state.profile.job] ? `<label class="check sub"><input type="checkbox" name="job" ${s.job ? 'checked' : ''}><span><b>${t('jobShow')}: ${L.flow.jobs[state.profile.job][0]}</b>${t('jobShowNote')}</span></label>` : ''}`;
}
export function placeBox() {
  const s = mySky();
  return `<h2 id="dialogTitle">${t('placeSet')}</h2><form id="placeForm">${placeFields()}<div class="button-row"><button class="primary-button">${t('save')}</button>${s.p ? btn(t('placeClear'), 'place-clear', 'secondary-button') : ''}</div></form>`;
}

// ---------------------------------------------------------------- map
export async function startMap(box, pick) {
  const svg = box.querySelector('svg'), pins = box.querySelector('.pins'), { WORLD, KOREA } = await import('./geo.js'); if (!box.isConnected) return null;
  const me = myPlace(), c0 = me ? project(me.lat, me.lon) : null, perKm = lat => 1000 / 40075 / Math.cos(lat * Math.PI / 180);
  svg.innerHTML = `<g transform="scale(.01)"><path class="land" d="${WORLD}"/><path class="land home" d="${KOREA}"/></g><g class="towns"></g><g class="rings"></g>`;
  const all = Object.values(PLACES).filter(p => !p.whole).map(p => [p, ...project(p.lat, p.lon)]);
  const list = everyone(), at = list.map(x => project(PLACES[x.p].lat, PLACES[x.p].lon)); let x, y, w, frame = 0; const ratio = () => box.clientHeight / box.clientWidth;
  const clampView = () => { w = Math.min(1000, Math.max(.6, w)); const h = w * ratio(); x = Math.min(1000 - w / 2, Math.max(w / 2, x)); y = Math.min(780 - h / 2, Math.max(Math.min(170 + h / 2, 480), y)); };
  function draw() {
    frame = 0; clampView(); const W = box.clientWidth, H = box.clientHeight, h = w * ratio(), k = W / w; svg.setAttribute('viewBox', `${x - w / 2} ${y - h / 2} ${w} ${h}`);
    const rings = svg.querySelector('.rings'); rings.innerHTML = c0 ? [5, 10, 50, 100, 300, 1000, 5000].filter(r => { const px = r * perKm(me.lat) * k; return px > 45 && px < W * .75; }).slice(0, 3).map(r => { const R = r * perKm(me.lat); return `<circle cx="${c0[0]}" cy="${c0[1]}" r="${R}" stroke-width="${1.4 / k}" stroke-dasharray="${5 / k} ${5 / k}"/><text x="${c0[0]}" y="${c0[1] - R - 4 / k}" font-size="${11 / k}">${num(r)}km</text>`; }).join('') : '';
    const cells = []; list.forEach((p, i) => { const px = (at[i][0] - x) * k + W / 2, py = (at[i][1] - y) * k + H / 2; if (px < -30 || py < -30 || px > W + 30 || py > H + 30) return; const c = cells.find(c => Math.hypot(c.px - px, c.py - py) < 44); c ? c.all.push(p) : cells.push({ px, py, all: [p] }); });
    const seen = w < 60 ? all.filter(([, a, b]) => Math.abs(a - x) < w / 2 && Math.abs(b - y) < h / 2) : [], free = (a, b) => !cells.some(c => Math.abs(c.px - (a - x) * k - W / 2) < 46 && Math.abs(c.py - (b - y) * k - H / 2) < 44);
    svg.querySelector('.towns').innerHTML = seen.map(([p, a, b]) => `<circle cx="${a}" cy="${b}" r="${2.2 / k}"/>${seen.length <= 45 && free(a, b) ? `<text x="${a}" y="${b - 6 / k}" font-size="${11 / k}">${p.names[lang]}</text>` : ''}`).join('');
    const spot = c0 && !list.some(p => p.mine) ? `<i class="spot" style="left:${(c0[0] - x) * k + W / 2}px;top:${(c0[1] - y) * k + H / 2}px">${t('meHere')}</i>` : '';
    pins.innerHTML = spot + cells.map(c => { const best = c.all.find(p => p.mine) || [...c.all].sort(byScore)[0], same = c.all.every(p => p.p === best.p); return `<button type="button" class="pin ${best.mine ? 'me' : ''}" style="left:${c.px}px;top:${c.py}px" data-ids="${c.all.map(p => p.id).join(',')}" aria-label="${same ? placeName(best.p) : ''} ${t('people', { n: c.all.length })}">${markOf(best)}${c.all.length > 1 ? `<b>${c.all.length}</b>` : ''}<span>${same ? PLACES[best.p].names[lang] : ''}</span></button>`; }).join('');
  }
  const soon = () => { frame ||= requestAnimationFrame(draw); };
  const fit = pts => { if (!pts.length) return false; const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys); x = (a + b) / 2; y = (c + d) / 2; w = Math.max(1.2, (b - a) * 1.35, (d - c) * 1.45 / ratio()); return true; };
  const near = () => { if (c0) { const five = list.map((p, i) => [p, at[i]]).filter(([p]) => !p.mine).sort((a, b) => byWay(a[0], b[0])).slice(0, 5).map(q => q[1]); fit([c0, ...five]); if (five.length) { x = c0[0]; y = c0[1]; w = Math.max(1.2, ...five.map(q => Math.max(Math.abs(q[0] - x) * 2.4, Math.abs(q[1] - y) * 2.5 / ratio()))); } else w = 14; } else if (!fit(at)) { [x, y] = project(36.2, 127.9); w = 20; } soon(); };
  near();
  const touches = new Map(); let moved = 0, gap = 0;
  const zoom = (f, cx = box.clientWidth / 2, cy = box.clientHeight / 2) => { const W = box.clientWidth, H = box.clientHeight, old = w; w = Math.min(1000, Math.max(.6, w * f)); const s = (old - w) / W; x += (cx - W / 2) * s; y += (cy - H / 2) * s; soon(); };
  box.addEventListener('pointerdown', e => { if (e.target.closest('.map-tools,.map-jump')) return; touches.set(e.pointerId, [e.clientX, e.clientY]); moved = touches.size > 1 ? 99 : 0; gap = 0; });
  box.addEventListener('pointermove', e => {
    const p = touches.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; touches.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (moved < 6) return; if (!box.hasPointerCapture(e.pointerId)) box.setPointerCapture(e.pointerId);
    const k = w / box.clientWidth / touches.size; x -= dx * k; y -= dy * k;
    if (touches.size === 2) { const [a, b] = [...touches.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]), r = box.getBoundingClientRect(); if (gap) zoom(gap / g, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); gap = g; } soon();
  });
  const up = e => { touches.delete(e.pointerId); gap = 0; }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); box.addEventListener('lostpointercapture', up);
  pins.addEventListener('click', e => { const b = e.target.closest('.pin'); if (!b || moved >= 6) return; e.stopPropagation(); const ids = b.dataset.ids.split(','), all = list.filter(p => ids.includes(p.id)); const spread = new Set(all.map(p => p.p)).size > 1; if (spread && w > 2 && all.length > 4) { fit(all.map(p => at[list.indexOf(p)])); w *= 1.2; return soon(); } pick(all); });
  const watch = new ResizeObserver(soon); watch.observe(box);
  return { in: () => zoom(.5), out: () => zoom(2), near, all: () => { x = 500; y = 400; w = 1000; soon(); }, dispose: () => { watch.disconnect(); cancelAnimationFrame(frame); } };
}

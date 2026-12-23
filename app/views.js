// Page markup. No side effects here: every function returns HTML from the current state.
import { t, L, lang, LANGS, fmtDate, typeName, typeFull, named, coded } from './i18n.js';
import { entries, keptDays, state, today, reading, isDone, playedDays, metTypes, streakNow } from './store.js';
import { cloud, member } from './cloud.js';
import { allowed, REPORT_SKU, SHOW_PRICES } from './plans.js';
import { homeCard } from './sky.js';
import { card as careCard, log as careLog } from './care.js';
import { card as recapCard, homeRecap } from './recap.js';
import { homeCard as tableCard, logTables } from './table.js';
import { homeCard as charmCard, logCharms } from './charm.js';
import { guideCard, startBanner, myCards, workReport } from './flow.js';
import { JOBS } from './work.js';
import { RELS, TYPES, TYPE_IDS, TYPE_COLOR, AXES, ELEMENTS, ELEMENT_COLOR, RITUAL_ELEMENT, ROMAN, scoreCheck, letters, nuance, STEMS, BRANCHES, scoreQuiz, averageAxes, typeFromAxes, axesFromType, pillars, stemElement, elementCounts, yearFlow, chemistry, moonPhase, addDays, rng, BRANCH_EL } from './engine.js';
import { reportFacts, entitled, fullState, reportOrder } from './report.js';
import { rarityInfo, TIERS } from './types64.js';
import { card as routineCard } from './routine.js';
import { dailyReportCard } from './daily-report.js';
import { lottoLabHtml } from './lotto-lab.js';
import { dreamArchiveHtml } from './dream-archive.js';
import { charmFunnelForResult, charmFunnelForDream } from './charm-funnel.js';
import { loveHomeCard, loveIndexCard } from './love.js';
import { drawDetail } from './draw-detail.js';

export const A = 'daily-play/assets/';
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (src, alt = '', extra = '') => `<img src="${A}${src}.webp" alt="${esc(alt)}" ${extra}>`;
/** The picture of a birth animal (0 = rat) or a star sign (0 = Aries). */
export const luckImg = (kind, i, small = true, extra = '') => img(`${kind}/${String(i).padStart(2, '0')}${small ? '-s' : ''}`, '', extra);
export const vibeImg = (id, small, extra = '') => img(`vibe/${id}${small ? '-s' : ''}`, typeFull(id), extra);
/** The five element sprites (wood, fire, earth, metal, water) as painted art. */
export const elementImg = (el, small = false) => `<img class="el-art" src="${A}element/${ELEMENTS[el]}${small ? '-s' : ''}.webp" alt="" aria-hidden="true">`;
const who = n => esc(n || t('someone'));
const subOk = s => /^[AO][HC]$/.test(s || '');
/** A line under the type's code when its 64-type detail traits are set: 'INFJ-A-C · 조용한 승부사 · 64유형 중 7위'. */
const subChip = (id, sub) => { const r = subOk(sub) ? rarityInfo(id, sub) : null; return r ? `<p class="sub-chip"><b>${r.code}</b> ${esc(L.rarity.combos[sub][0])} · ${t('rankOf64', { n: r.rank })}</p>` : ''; };
/** The 64-type card on the home and My Vibe pages. */
function rarityEntry() {
  const p = state.profile; if (!p.type) return '';
  const r = subOk(p.sub) ? rarityInfo(p.type, p.sub) : null;
  return `<a class="card rarity-entry" href="#rarity" style="--c:${r ? TIERS[r.tier].color : '#243ed3'}"><small>${t('rarityTitle')}</small>${r ? `<strong><i>#</i>${r.rank}<em>/64</em></strong><b>${r.code} · ${esc(L.rarity.combos[p.sub][0])}</b><span>${L.rarity.tiers[r.tier]} · ${t('rarityHomeCta')} ›</span>` : `<p>${t('rarityHomeDesc')}</p><span>${t('rarityHomeCta')} ›</span>`}</a>`;
}
export const RITUALS = ['draw', 'frequency', 'cookie', 'tarot', 'numbers'];
const ASSET = { draw: 'printer', frequency: 'radio', cookie: 'cookie', tarot: 'tarot', numbers: 'numbers' };
export const REPORTS = { saju: 'sajuTitle', job: 'jobTitle', compat: 'compatTitle', year: 'yearTitle', palm: 'palmTitle', face: 'faceTitle', dream: 'dreamTitle', full: 'frTitle' };
const THUMB = { saju: 'report-saju', job: 'printer', compat: 'friends', year: 'report-tojeong', palm: 'report-palm', face: 'report-face', dream: 'envelope', full: 'report-saju' };

// ---------------------------------------------------------------- shared pieces
export const cookieText = d => L.cookies[d.cookie % L.cookies.length];
export const question = d => { const i = d.question % L.questions.length; return { id: `q${i}`, q: L.questions[i][0], a: L.questions[i].slice(1) }; };
export function sceneData(d) {
  return { ...d, code: letters(d.mode), baseCode: d.type ? letters(d.type) : '', baseline: d.type, zodiac: L.signs[d.sign] || '?', animal: L.animals[d.animal] || '?', tarotName: `${L.tarot[d.tarot][0]} (${ROMAN[d.tarot]})`, theme: L.rel[d.rel].t[d.variant], displayDate: d.date.replaceAll('-', '.'), cookie: cookieText(d), card: d.tarot === 17 ? '' : String(d.tarot).padStart(2, '0'),
    labels: { usual: t('usual'), today: t('todayMe'), animal: t('animal'), sign: t('sign'), tarot: t('tarot'), job: t('jobWork'), mood: t('fqMood'), cookie: t('cookieTag'), canvas: t('canvasLabel') } };
}
export function axisBars(list, cls = '') { // list: [{axes, color, label}]
  return `<div class="axis-bars ${cls}">${L.axes.map((ax, i) => `<div class="axis"><span>${ax[0]}</span><div class="axis-line" role="img" aria-label="${ax[0]} – ${ax[1]}">${list.map(s => `<i style="left:${50 - s.axes[i] * 46}%;background:${s.color}" title="${esc(s.label)}"></i>`).join('')}</div><span>${ax[1]}</span></div>`).join('')}${list.length > 1 ? `<p class="legend">${list.map(s => `<span><i style="background:${s.color}"></i>${esc(s.label)}</span>`).join('')}</p>` : ''}</div>`;
}
export const energyBars = e => `<div class="energy">${ELEMENTS.map((k, i) => `<div><div class="energy-col"><i style="height:${Math.max(4, Math.min(100, e[i] * 2))}%;background:${ELEMENT_COLOR[k]}"></i></div><b>${e[i]}</b><span>${L.elements[k]}</span></div>`).join('')}</div>`;
const orbs = date => `<div class="orbs" role="img" aria-label="${t('orbs', { n: RITUALS.filter(k => isDone(k, date)).length })}">${RITUALS.map(k => `<i class="${isDone(k, date) ? 'on' : ''}" style="--c:${ELEMENT_COLOR[RITUAL_ELEMENT[k]]}"></i>`).join('')}</div>`;
const btn = (text, action, cls = 'primary-button', extra = '') => `<button type="button" class="${cls}" data-action="${action}" ${extra}>${text}</button>`;
export const arrow = '<span aria-hidden="true">→</span>';
const card = (title, body, cls = '') => `<section class="card ${cls}"><h3>${title}</h3>${body}</section>`;
const peers = () => (cloud.answers || []).map(a => scoreQuiz(a.a));
export function peerView() { const list = peers(); if (!list.length) return null; const axes = averageAxes(list); return { n: list.length, axes, type: typeFromAxes(axes, state.profile.type) }; }
const shownToday = () => { const d = state.days[today()]; return isDone('draw') ? d.mode : ''; };
// ---------------------------------------------------------------- guest sign-up nudge (non-members only)
/** The plays that show the free sign-up card under the result. Signed-in members never see it. */
export const NUDGE_KINDS = ['draw', 'tarot', 'cookie'];
const NUDGE_KEY = 'todayluck-nudge-closed';
const nudgeClosed = kind => { try { return !!JSON.parse(sessionStorage.getItem(NUDGE_KEY) || '{}')[kind]; } catch { return false; } };
/** Keep the card closed on this page for the rest of the session. */
export function closeNudge(kind) { try { sessionStorage.setItem(NUDGE_KEY, JSON.stringify({ ...JSON.parse(sessionStorage.getItem(NUDGE_KEY) || '{}'), [kind]: 1 })); } catch { /* storage off */ } }
function guestNudge(kind) {
  const key = 'nudge' + kind[0].toUpperCase() + kind.slice(1);
  return `<section class="guest-nudge" data-kind="${kind}" aria-label="${esc(t('nudgeBadge'))}">\n    <span class="nudge-badge"><i aria-hidden="true">✦</i> ${t('nudgeBadge')}</span>\n    <p class="nudge-copy">${t(key)}</p>\n    ${btn(`${t('nudgeCta')} ${arrow}`, 'signup', 'primary-button nudge-cta')}\n    <button type="button" class="nudge-close" data-action="nudge-close" data-kind="${kind}">${t('nudgeClose')}</button>\n  </section>`;
}
const loginButton = () => btn(`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.200a5.300 5.300 0 0 1-2.300 3.500v2.900h3.700c2.200-2 3.400-5 3.400-8.500z"/><path fill="#34A853" d="M12 23.500c3.100 0 5.700-1 7.600-2.800l-3.700-2.900c-1 .700-2.300 1.100-3.900 1.100-3 0-5.500-2-6.400-4.700H1.800v3A11.500 11.500 0 0 0 12 23.500z"/><path fill="#FBBC05" d="M5.600 14.200a6.900 6.900 0 0 1 0-4.400v-3H1.800a11.500 11.500 0 0 0 0 10.400z"/><path fill="#EA4335" d="M12 5.100c1.700 0 3.200.6 4.400 1.700l3.300-3.300A11.500 11.500 0 0 0 1.800 6.800l3.800 3C6.500 7.100 9 5.100 12 5.100z"/></svg> ${t('loginGoogle')}`, 'login', 'google-button');

// ---------------------------------------------------------------- home
function identity() {
  const p = state.profile, peer = peerView(), td = shownToday();
  const col = (route, title, type, fallback, alt, extra = '') => `<button class="identity-column" type="button" data-route="${route}"><h2>${title}</h2><strong>${type || '?'}</strong>${type ? vibeImg(type, false, 'class="vibe"') : img(fallback, alt, extra)}<small>${type ? `<b>${letters(type)}</b> ` : ''}${esc(typeName(type))}</small></button>`;
  return `<div class="identity-preview">${col(p.type ? 'me' : 'quiz', t('byMe'), p.type, 'portrait-me', t('byMe'))}${col('friends', t('byFriends'), peer?.type, 'portrait-friend', t('byFriends'))}${col('draw', t('todayMe'), td, 'envelope', t('todayMe'), 'class="envelope"')}</div>`;
}
export const MOOD = ['😣', '😶', '🙂', '😄', '🤩'];
/** The colour each real mood step paints on the calendar: rough → great. */
export const MOOD_COLOR = { 1: '#ef4444', 2: '#f97316', 3: '#eab308', 4: '#22c55e', 5: '#c8f832' };
export const moodHint = m => m ? t('moodNotes')[m - 1] : t('notePh');
export function moodCard(date = today()) { const d = state.days[date] || {}; return `<form class="mood-form" data-date="${date}"><div class="moods" role="group" aria-label="${t('moodQ')}">${t('moods').map((m, i) => `<button type="button" data-mood="${i + 1}" aria-pressed="${d.mood === i + 1}"><i aria-hidden="true">${MOOD[i]}</i>${m}</button>`).join('')}</div><div class="reply-box" aria-live="polite">${moodReply(date)}</div><label class="field"><span class="sr">${t('note')}</span><input name="note" maxlength="120" value="${esc(d.note)}" placeholder="${moodHint(date === today() && d.mood)}" autocomplete="off"></label></form>`; }
/** What the app says back once a mood is picked: a line for it, the change since yesterday, the last seven days. */
export function moodReply(date) {
  const m = state.days[date]?.mood; if (!m || date !== today()) return '';
  const was = state.days[addDays(date, -1)]?.mood, todo = ['cookie', 'tarot'].filter(k => !isDone(k)), week = Array.from({ length: 7 }, (_, i) => addDays(date, i - 6));
  return `<div class="reply mood-${m}"><p class="reply-line">${L.react.mood[m - 1][Math.floor(Date.parse(date) / 864e5) % 3]}</p>${was ? `<p class="reply-sub">${t(m > was ? 'moodUp' : m < was ? 'moodDown' : 'moodEven')}</p>` : ''}
    <div class="mood-week" role="img" aria-label="${t('moodWeek')}: ${week.map(d => state.days[d]?.mood ? t('moods')[state.days[d].mood - 1] : '-').join(', ')}">${week.map(d => { const x = state.days[d]?.mood; return `<span class="${d === date ? 'now' : ''}"><i style="bottom:${x ? (x - 1) * 8 : 0}px">${x ? MOOD[x - 1] : '<u></u>'}</i><b>${t('weekday')[new Date(d + 'T12:00:00Z').getUTCDay()]}</b></span>`; }).join('')}</div>
    ${m < 3 && todo.length ? `<p class="reply-links">${todo.map(k => `<a href="#${k}">${t(k === 'cookie' ? 'moodCookie' : 'moodTarot')} ›</a>`).join('')}</p>` : ''}</div>`;
}
/** The small bottom-sheet modal for one date: that day's fortune, the real mood and the reason in one line. */
export function moodSheet(date) {
  const x = state.days[date] || {}, d = reading(date), mood = x.mood ? +x.mood : 0, note = x.note || '', draw = x.done?.draw && x.mode ? x.mode : '', tarot = x.done?.tarot && L.tarot[x.tarot] ? x.tarot : null, q = x.q && L.questions[+x.q.slice(1).split(':')[0]];
  const recorded = draw || tarot !== null || q || mood || note || x.done?.cookie || x.done?.numbers || x.done?.frequency || x.self;
  const dow = t('weekday')[new Date(date + 'T12:00:00Z').getUTCDay()];
  return `<h2 id="dialogTitle">${fmtDate(date, { year: 'numeric', month: 'long', day: 'numeric' })} (${dow})</h2>
    <form id="moodSheetForm" class="mood-sheet" data-date="${date}">
      <section class="ms-section"><h3 class="mini">${t('moodSheetFortune')}</h3>
        <p class="ms-line"><small>${t('moodSheetLine')}</small><b>${L.rel[d.rel].t[d.variant]}</b></p>
        ${draw ? `<div class="ms-item">${vibeImg(draw, true)}<p><b>${draw}</b> ${named(draw)}</p></div>` : ''}
        ${tarot !== null ? `<div class="ms-item">${img(`tarot/${String(x.tarot).padStart(2, '0')}-s`, L.tarot[x.tarot][0])}<p><b>${L.tarot[x.tarot][0]}</b> · ${L.tarot[x.tarot][1]}</p></div>` : ''}
        ${q ? `<p class="ms-q">${t('dailyQ')} · ${q[0]} <b>${q[1 + +x.q.split(':')[1]]}</b></p>` : ''}
        ${recorded ? '' : `<p class="muted ms-empty">${t('dayEmpty')}</p>`}
      </section>
      <section class="ms-section"><h3 class="mini">${t('moodSheetMood')}</h3>
        <div class="mood-chips" role="group" aria-label="${t('moodQ')}">${t('moods').map((m, i) => `<button type="button" data-sheet-mood="${i + 1}" aria-pressed="${mood === i + 1}" style="--mood:${MOOD_COLOR[i + 1]}"><i aria-hidden="true">${MOOD[i]}</i><span>${m}</span></button>`).join('')}</div>
      </section>
      <label class="field ms-why"><span>${t('moodWhy')}</span><input name="why" maxlength="120" value="${esc(note)}" placeholder="${t('moodWhyPh')}" autocomplete="off" enterkeyhint="done"></label>
      <button class="primary-button" type="submit">${t('save')}</button>
    </form>`;
}
function questionCard() {
  const d = reading(), q = question(d), mine = state.days[d.date]?.q;
  return card(t('dailyQ'), `<p class="q">${q.q}</p><div class="choices">${q.a.map((a, i) => `<button type="button" data-q="${q.id}:${i}" aria-pressed="${mine === `${q.id}:${i}`}">${a}</button>`).join('')}</div><div class="reply-box" aria-live="polite">${questionReply()}</div>`, 'question-card');
}
/** The reply to today's answer. Questions go round the four traits in order, and the first option is always the left side. */
export function questionReply() {
  const d = reading(), q = question(d), mine = state.days[d.date]?.q; if (!mine?.startsWith(q.id + ':')) return '';
  const n = +q.id.slice(1), pick = +mine.split(':')[1], ax = n % 4, p = state.profile, name = L.axes[ax][pick], code = letters(p.type), usual = code && (code[ax] === 'ENFP'[ax] ? 0 : 1);
  const all = Object.values(state.days).map(x => x.q?.match(/^q(\d+):([01])$/)).filter(m => m && m[1] % 4 === ax), left = all.filter(m => m[2] === '0').length;
  const votes = (cloud.friends || []).filter(f => f.today?.date === d.date && f.today.q?.startsWith(q.id + ':')), who2 = [0, 1].map(i => votes.filter(f => f.today.q === `${q.id}:${i}`));
  return `<div class="reply side-${pick}"><p class="reply-line">${L.react.q[n][pick]}</p><p class="reply-sub">${!code ? `${t('qNoType', { a: name })} <a href="#quiz/core">${t('qFindType')} ›</a>` : t(usual === pick ? 'qSame' : 'qOther', { x: code, a: name })}</p>
    ${all.length > 1 ? `<div class="tally"><small>${t('qTally')}</small><p><span>${L.axes[ax][0]} <b>${left}</b></span><i><u style="width:${left / all.length * 100}%"></u></i><span><b>${all.length - left}</b> ${L.axes[ax][1]}</span></p></div>` : ''}
    ${votes.length ? `<p class="reply-sub">${t('dailyQFriends')}: ${q.a.map((a, i) => `${a} ${who2[i].length}`).join(' · ')}</p>` : ''}${btn(t('qAsk'), 'ask-question', 'secondary-button small-button')}</div>`;
}
const pokeLine = () => { return cloud.pokes.length ? `<p class="poke-line">${cloud.pokes.slice(0, 3).map(p => `<span><i class="dot" style="background:${ELEMENT_COLOR[p.el]}"></i>${t('gotEnergy', { name: who(p.name), x: L.elements[p.el] })}</span>`).join('')}</p>` : ''; };
// ---------------------------------------------------------------- home hero: one of three core plays, picked at random per visit
const HERO_ORDER = ['draw', 'tarot', 'cookie'];
const HERO = {
  draw: { asset: 'printer', title: 'heroDrawTitle', desc: 'heroDrawDesc', route: 'draw' },
  tarot: { asset: 'tarot', title: 'heroTarotTitle', desc: 'heroTarotDesc', btn: 'heroTarotBtn', route: 'tarot' },
  cookie: { asset: 'cookie', title: 'heroCookieTitle', desc: 'heroCookieDesc', btn: 'heroCookieBtn', route: 'cookie' },
};
let heroPick = '';
/** Pick one of the three core plays for this visit — paths not yet done today come first. */
export function rollHero() {
  const undone = HERO_ORDER.filter(k => !isDone(k)), pool = undone.length ? undone : HERO_ORDER;
  heroPick = pool[Math.floor(Math.random() * pool.length)];
  return heroPick;
}
export function setHero(k) { if (HERO_ORDER.includes(k)) heroPick = k; }
const HERO_ACT = { draw: '뽑기', tarot: '뒤집기', cookie: '깨기' };
const HERO_TAB = { draw: '뽑기', tarot: '타로', cookie: '쿠키' };
function heroPlay() {
  const k = HERO_ORDER.includes(heroPick) ? heroPick : rollHero(), h = HERO[k], machine = k === 'draw';
  const actLabel = HERO_ACT[k] || t(h.btn);
  return `<div class="hero-play hero-clean" data-hero="${k}">
      <div class="hero-play-media${machine ? ' machine-wrap' : ''}">
        <button type="button" class="hero-play-img${machine ? ' machine-visual' : ''}" data-route="${h.route}" aria-label="${esc(t(h.title))}">${img(h.asset, t(h.title), 'fetchpriority="high" decoding="sync"')}</button>
        ${machine ? `<span class="machine-brand" aria-hidden="true">TODAYLUCK</span>` : ''}
        <button class="hero-float-btn${machine ? ' on-machine' : ''}" type="button" data-route="${h.route}">${esc(actLabel)} ${arrow}</button>
      </div>
      <div class="hero-switch hero-switch-min" role="tablist" aria-label="${esc(t('heroSwitch'))}">${HERO_ORDER.map(x => `<button type="button" role="tab" aria-selected="${x === k}" class="${x === k ? 'on' : ''}" data-action="hero-pick" data-v="${x}">${esc(HERO_TAB[x])}${isDone(x) ? ' ✓' : ''}</button>`).join('')}</div>
    </div>`;
}
export function home() {
  const n = streakNow(), doneN = RITUALS.filter(k => isDone(k)).length;
  return `<section class="home">
    <div class="day-bar"><span>${fmtDate(today())}</span><b>${n ? t('streakN', { n }) : t('streakZero')}</b>${orbs(today())}<span>${t('orbs', { n: doneN })}</span></div>${pokeLine()}
    <div class="routine-slot" data-where="home">${routineCard()}</div>
    <div class="home-hero"><h1 class="hero-heading"><span>${t('heroA')}</span><span>${t('heroB')}</span><span>${t('heroC')}</span></h1>
      <div class="hero-stage">${heroPlay()}</div>
      ${identity()}</div>
    <section class="daily-strip"><div class="strip-intro"><h2 class="section-underline">${t('collection')}</h2><p>${t('collectionDesc')}</p></div>
      ${RITUALS.slice(1).map(k => `<button class="daily-item" data-route="${k}" type="button">${img(ASSET[k])}<strong>${t(k + 'Short')}</strong>${isDone(k) ? `<span class="done-dot">${t('doneToday')}</span>` : ''}</button>`).join('')}</section>
    <div class="home-cards">${dailyReportCard()}${homeRecap()}${loveHomeCard()}${startBanner()}${guideCard()}${charmCard()}${tableCard()}${homeCard()}${card(t('moodQ'), moodCard())}${careCard()}${questionCard()}${dailyCard()}${rarityEntry()}</div>
    <section class="reference-strip"><h2><a href="#me">${t('atlas')} <span>›</span></a></h2><div class="reference-links">${Object.entries(REPORTS).map(([id, k]) => `<a href="#report/${id}">${t(k)}</a>`).join('')}</div></section></section>`;
}

// ---------------------------------------------------------------- the five plays
/** The five signals of the radio. Whatever is already known is filled in, the rest is picked by hand. */
export const SIGNALS = ['animal', 'zodiac', 'job', 'mood', 'tarot'];
const signalName = id => t({ animal: 'animal', zodiac: 'sign', job: 'jobWork', mood: 'fqMood', tarot: 'tarot' }[id]);
export function signalValue(id) { const d = reading(), m = state.days[today()]?.mood, j = state.profile.job; return id === 'animal' ? L.animals[d.animal] || '' : id === 'zodiac' ? L.signs[d.sign] || '' : id === 'job' ? (JOBS[j] ? L.flow.jobs[j][0] : '') : id === 'mood' ? (m ? t('moods')[m - 1] : '') : L.tarot[d.tarot][0]; }
/** True when the person chose it, so pressing again may change it. */
export const signalByHand = id => id === 'job' || id === 'mood' || (id !== 'tarot' && !state.profile.birth);
export const signalButton = (id, on) => { const v = signalValue(id); return `<button type="button" data-band="${id}" aria-pressed="${!!on}" class="${v ? '' : 'ask'}">${signalName(id)}<span>${v || `＋ ${t('fqSet')}`}</span></button>`; };
export function signalBox(id) {
  const now = reading(), list = id === 'animal' ? L.animals.map((x, i) => [i, luckImg('animal', i), x, now.animal === i]) : id === 'zodiac' ? L.signs.map((x, i) => [i, luckImg('sign', i), x, now.sign === i]) : id === 'job' ? Object.entries(JOBS).map(([k, [, pic]]) => [k, pic, L.flow.jobs[k][0], state.profile.job === k]) : t('moods').map((x, i) => [i + 1, MOOD[i], x, state.days[today()]?.mood === i + 1]);
  return `<h2 id="dialogTitle">${t('fqPick', { x: signalName(id) })}</h2><div class="pick-grid ${['animal', 'zodiac'].includes(id) ? 'pics' : ''}">${list.map(([v, pic, x, on]) => `<button type="button" data-pick="${id}:${v}" aria-pressed="${on}"><i aria-hidden="true">${pic}</i>${x}</button>`).join('')}</div>${['animal', 'zodiac'].includes(id) ? btn(t('fqBirth'), 'begin', 'text-link') : ''}`;
}
function signalLines(d) {
  const p = state.profile, m = state.days[d.date]?.mood, line = { animal: d.link && L.links[d.link], zodiac: d.sign >= 0 && `${L.flow.signs[d.sign]} ${L.moonEl[d.moon.sign % 4]}`, job: JOBS[p.job] && `${t('jobTry')}: ${L.flow.jobs[p.job][1][d.rel]}`, mood: m && L.react.mood[m - 1][Math.floor(Date.parse(d.date) / 864e5) % 3], tarot: L.tarot[d.tarot][2] };
  return `<h3 class="mini">${t('fqLines')}</h3><ul class="signal-lines">${SIGNALS.filter(k => line[k]).map(k => `<li>${k === 'animal' ? luckImg('animal', d.animal) : k === 'zodiac' ? luckImg('sign', d.sign) : k === 'tarot' ? img(`tarot/${String(d.tarot).padStart(2, '0')}-s`) : `<i aria-hidden="true">${k === 'job' ? JOBS[p.job][1] : MOOD[m - 1]}</i>`}<p><small>${signalName(k)} · ${signalValue(k)}</small>${line[k]}</p></li>`).join('')}</ul>`;
}
export function ritualPage(kind) {
  const d = sceneData(reading());
  const base = kind === 'draw' ? `<div class="ritual-baseline"><span>${t('usual')}</span>${d.type ? `<strong>${d.type}</strong><button class="text-link" data-action="profile">${t('edit')}</button>` : `<button class="text-link" data-route="quiz">${t('quizCta')}</button>`}</div>` : '';
  const controls = kind === 'frequency' ? `<div class="band-buttons">${SIGNALS.map(id => signalButton(id)).join('')}</div>` : kind === 'numbers' ? `<div class="progress-numbers" id="numberProgress">${'<span>?</span>'.repeat(6)}</div>` : '';
  return `<article class="ritual-page"><nav class="breadcrumb"><a href="#home">${t('navHome')}</a><span>›</span><span>${t(kind + 'Short')}</span></nav><div class="ritual-layout"><div class="ritual-info"><p class="eyebrow">TODAYLUCK · ${kind.toUpperCase()}</p><h1>${t(kind + 'Title')}</h1><p class="ritual-description">${t(kind + 'Desc')}</p>${base}</div>
    <section class="ritual-stage-wrap" data-kind="${kind}" aria-label="${t(kind + 'Short')} 3D"><div class="scene-title"><span>TODAYLUCK</span><span>${d.displayDate}</span></div><div class="scene-mount" id="sceneMount"></div><div class="scene-caption" id="sceneCaption">${t(kind + 'Cap')}</div></section>
    <div class="ritual-controls">${kind === 'tarot' ? tarotTabs(1) : ''}${controls}<button class="primary-button" id="ritualPrimary" type="button" data-action="primary" ${kind === 'frequency' ? 'disabled' : ''}>${t(kind + 'Btn')} ${arrow}</button><p class="ritual-status" id="ritualStatus" aria-live="polite">${kind === 'frequency' ? t('signalN', { n: 0 }) : t('directTouch')}</p></div>
    <section class="result-panel" id="ritualResult" aria-live="polite" hidden></section></div>
    ${kind === 'numbers' ? lottoLabHtml() : ''}<section class="ritual-next"><h2>${t('otherPlay')}</h2><div class="button-row">${RITUALS.filter(k => k !== kind).map(k => `<a href="#${k}">${t(k + 'Short')}${isDone(k) ? ' ✓' : ''} ›</a>`).join('')}</div></section></article>`;
}
// ---------------------------------------------------------------- tarot: long readings and two or three cards
const thumb = n => `${A}tarot/${String(n).padStart(2, '0')}-s.webp`;
const notes = list => `<dl class="notes">${list.map(([k, x]) => `<dt>${t(k)}</dt><dd>${x}</dd>`).join('')}</dl>`;
const longCard = n => { const c = L.deck.cards[n]; return notes([['story', c[0]], ['inLove', c[1]], ['inWork', c[2]], ['careful', c[3]], ['tryThis', `<b>${c[4]}</b>`]]); };
const tarotTabs = now => `<nav class="seg" aria-label="${t('tarot')}">${[1, 2, 3].map(n => `<a href="#${n === 1 ? 'tarot' : `spread/${n}`}" ${n === now ? 'aria-current="page"' : ''}>${t('spread' + n)}${n > 1 && !allowed('spread' + n, cloud.pass) ? ' 🔒' : ''}</a>`).join('')}</nav>`;
const TONE = [0, 0, 1, 3, 0, 1, 3, 0, 3, 1, 2, 1, 1, 2, 3, 2, 2, 3, 1, 3, 2, 3]; // go, still, turn, warm
function spreadBody(x) { // x: {n, topic, cards, ai}
  const pos = t('pos' + x.n), last = x.cards.at(-1), C = L.deck.cards;
  return `${x.cards.map((c, i) => `<section class="spread-read"><img src="${thumb(c)}" alt="" loading="lazy"><div><p class="result-kicker">${pos[i]}</p><h3>${L.tarot[c][0]}</h3><p class="chip">${L.tarot[c][1]}</p></div><div class="spread-text"><p><b>${x.topic ? C[c][x.topic] : L.tarot[c][2]}</b></p><p>${C[c][0]}</p></div></section>`).join('')}
    <section class="together"><h3>${t('together')}</h3><p>${L.deck.link[TONE[x.cards[0]] * 4 + TONE[last]]}</p>${notes([['careful', C[x.cards[x.n - 2]][3]], ['tryThis', `<b>${C[last][4]}</b>`]])}</section>`;
}
const aiText = text => `<p class="ai-text">${esc(text).replace(/\n+/g, '<br>')}</p><p class="fine-print">${t('aiNote')}</p>`;
export const spreadResult = x => `${spreadBody(x)}${x.ai ? `<div class="ai-box">${aiText(x.ai)}</div>` : member() && window.aiReady ? `<div class="ai-box">${btn(`✦ ${t('aiRead')}`, 'ai-spread')}<p class="fine-print">${t('aiSaved')}</p></div>` : ''}<div class="button-row">${btn(t('shareFriend'), 'share-spread', 'primary-button small-button')}<a class="secondary-button small-button" href="#mypage">${t('toArchive')} ›</a></div>${member() || !cloud.on ? '' : `<div class="save-hint"><p>${t('loginWhy')}</p>${loginButton()}</div>`}`;
export function spreadPage(n, topic, done) {
  const locked = !allowed('spread' + n, cloud.pass);
  return `<article class="ritual-page spread-page"><nav class="breadcrumb"><a href="#home">${t('navHome')}</a><span>›</span><a href="#tarot">${t('tarotShort')}</a></nav><div class="ritual-layout"><div class="ritual-info"><p class="eyebrow">TODAYLUCK · TAROT ${n}</p><h1>${t(`spread${n}Title`)}</h1><p class="ritual-description">${t(`spread${n}Desc`)}</p></div>
    ${locked ? `<section class="ritual-stage-wrap spread-lock"><h2>${t('lockTitle')}</h2><p>${t('lockDesc')}</p><a class="primary-button" href="#tarot">${t('spread1')} ${arrow}</a></section>` : `<section class="ritual-stage-wrap spread-stage" id="spreadStage" data-n="${n}"><div class="scene-title"><span>TODAYLUCK</span><span>${today().replaceAll('-', '.')}</span></div><div class="slots">${t('pos' + n).map(p => `<div class="slot"><i></i><span>${p}</span></div>`).join('')}</div><div class="fan"></div></section>`}
    <div class="ritual-controls">${tarotTabs(n)}${locked ? '' : `<div class="seg topics">${t('spreadTopics').map((x, i) => `<button type="button" data-topic="${i}" aria-pressed="${i === topic}">${x}</button>`).join('')}</div><p class="ritual-status" id="spreadStatus" aria-live="polite">${done ? `<strong>${t('resultReady')}</strong>` : t('shuffling')}</p><p class="fine-print">${t('spreadKeep')}</p>`}</div>
    <section class="result-panel" id="spreadResult" ${done && !locked ? '' : 'hidden'}>${done ? spreadResult(done) : ''}</section></div></article>`;
}

// ---------------------------------------------------------------- everything kept, day by day
export function dayLog(date, tab = 'all') {
  const x = state.days[date], on = x.done || {}, every = tab === 'all', plays = every || tab === 'draw', tarot = every || tab === 'tarot', r = reading(date), item = (title, html) => `<div class="log"><h4>${title}</h4>${html}</div>`, q = x.q && L.questions[+x.q.slice(1).split(':')[0]];
  const drop = (list, id) => btn(t('removeOne'), 'forget', 'text-link quiet', `data-date="${date}" data-list="${list}" data-id="${esc(id)}"`);
  return [plays && on.draw && L.types[x.mode] && item(t('drawShort'), `<div class="peer-head">${vibeImg(x.mode, true, 'loading="lazy"')}<div><strong>${x.mode}</strong><b>${named(x.mode)}</b></div></div><p>${L.types[x.mode][1]}</p>`),
    plays && on.frequency && x.axes && item(t('frequencyShort'), axisBars([{ axes: x.axes, color: '#f45f53', label: t('today') }])),
    plays && on.cookie && item(t('cookieShort'), `<p><b>${cookieText(r)}</b></p>`),
    plays && on.numbers && item(t('numbersShort'), `<div class="number-row">${r.numbers.map(n => `<span class="number-ball">${String(n).padStart(2, '0')}</span>`).join('')}</div>`),
    (plays || tarot) && on.tarot && L.tarot[x.tarot] && item(t('tarotShort'), `<div class="log-card"><img src="${thumb(x.tarot)}" alt="" loading="lazy"><div><b>${L.tarot[x.tarot][0]}</b><p>${L.tarot[x.tarot][2]}</p></div></div>${longCard(x.tarot)}`),
    ...(tarot ? entries(date, 'spreads').map(s => item(`${t('spreadN', { n: s.n })} · ${t('spreadTopics')[s.topic]}`, `${spreadBody(s)}${s.ai ? `<div class="ai-box">${aiText(s.ai)}</div>` : ''}${drop('spreads', s.id)}`)) : []),
    ...(every || tab === 'dream' ? entries(date, 'dreams').map(s => item(t('dreamTitle'), `<blockquote>${esc(s.text)}</blockquote>${(s.hits || []).filter(i => L.dreams[i]).map(i => `<div class="dream-hit"><b>${L.dreams[i][0]}</b><p>${L.dreams[i][2]}</p></div>`).join('')}${s.ai ? `<div class="ai-box">${aiText(s.ai)}</div>` : ''}${drop('dreams', s.id)}`)) : []),
    every && entries(date, 'charms').length && item(t('cmTitle'), logCharms(date)), every && x.quest?.done && item(t('caQuest'), careLog(x)), every && entries(date, 'tables').length && item(t('tbTitle'), logTables(entries(date, 'tables'))), every && x.self && item(t('c12'), `<p><b>${coded(x.self.type, x.self.axes)}</b> · ${x.self.type} ${typeName(x.self.type)}</p>${axisBars([{ axes: x.self.axes, color: '#f45f53', label: t('today') }])}`), every && x.saju && item(t('sajuAi'), aiText(x.saju)), every && q && item(t('dailyQ'), `<p>${q[0]} <b>${q[1 + +x.q.split(':')[1]]}</b></p>`),
    every && (x.mood || x.note) && item(t('moodQ'), `${x.mood ? `<p><b>${t('moods')[x.mood - 1]}</b></p>` : ''}${x.note ? `<p>${esc(x.note)}</p>` : ''}`)].filter(Boolean).join('');
}
function archive(v) {
  const days = keptDays(v.tab), tag = d => { const x = state.days[d], s = entries(d, 'spreads').length, m = entries(d, 'dreams').length; return [x.done?.draw && x.mode, x.done?.tarot && L.tarot[x.tarot]?.[0], s && `${t('tarot')} +${s}`, m && t('dreamN', { n: m })].filter(Boolean).map(y => `<span>${y}</span>`).join(''); };
  return `<section class="report-section" id="archive"><h2>${t('archive')}</h2><p class="muted">${t('archiveLead')}</p><div class="seg">${['all', 'draw', 'tarot', 'dream'].map((k, i) => `<button type="button" data-tab="${k}" aria-pressed="${v.tab === k}">${t('archiveTabs')[i]}</button>`).join('')}</div>
    <div class="archive">${days.slice(0, v.n).map(d => `<details class="card" data-kept="${d}" ${v.open.has(d) ? 'open' : ''}><summary>${state.days[d].done?.draw && state.days[d].mode ? vibeImg(state.days[d].mode, true, 'loading="lazy"') : '<i class="blank" aria-hidden="true">✦</i>'}<div><b>${fmtDate(d, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' })}</b><p>${tag(d)}</p></div></summary>${v.open.has(d) ? dayLog(d, v.tab) : ''}</details>`).join('') || `<p class="card muted">${t('archiveNone')}</p>`}</div>${days.length > v.n ? btn(t('moreDays'), 'more-days', 'secondary-button') : ''}</section>`;
}
export const fallbackImage = kind => img(ASSET[kind], t(kind + 'Short'), 'class="scene-fallback"');
const stars = n => `<span class="stars" role="img" aria-label="${n}/5">${'●'.repeat(n)}<i>${'●'.repeat(5 - n)}</i></span>`;
/** The #draw result as one daily receipt: summary → luck points → animal → star sign → tarot & five energies. */
function drawMain(d) {
  const s = sceneData(d), R = L.rel[d.rel], x = drawDetail(d), Lk = x.luck, An = x.animal, Sg = x.sign, Tr = x.tarot;
  const summary = `<section class="draw-sec draw-summary" aria-label="${esc(t('todayMe'))}">
    <div class="result-vibe">${vibeImg(d.mode)}<div><div class="result-kicker">${s.displayDate} · ${t('todayMe')}</div><p class="type-display">${d.mode}</p><h3>${typeName(d.mode)}</h3><p class="code-chip">${coded(d.mode)}</p>${d.sub ? subChip(d.mode, d.sub) : ''}</div></div>
    <p class="result-desc strong">${d.type ? (d.type === d.mode ? t('drawSame', { b: typeName(d.mode) }) : t('drawResult', { a: typeName(d.type), b: typeName(d.mode) })) : t('drawResultNoBase', { b: typeName(d.mode) })}</p>
    <div class="draw-brief"><small>${t('drawBriefLabel')}</small><p>${esc(x.brief)}</p></div>
    <h2>${s.theme}</h2><p class="result-desc">${R.d[d.variant]}</p>
    <div class="todo"><small>${t('doThis')}</small><strong>${R.a[d.variant]}</strong></div>
    <div class="result-data four">${['love', 'work', 'money', 'body'].map(k => `<div><small>${t(k)}</small>${stars(d.stars[k])}</div>`).join('')}</div>
    <div class="draw-axis"><small class="draw-sub-label">${t('drawAxisLabel')}</small>${axisBars([...(d.type ? [{ axes: state.profile.axes?.some(Boolean) ? state.profile.axes : axesFromType(d.type), color: '#a9adbd', label: t('usual') }] : []), { axes: d.axes, color: '#f45f53', label: t('today') }])}</div>
    ${x.born ? '' : `<div class="draw-birth-note"><p>${t('drawNoBirth')}</p>${btn(t('addBirth'), 'begin', 'secondary-button small-button')}</div>`}
  </section>`;
  const luck = `<section class="draw-sec draw-luck" aria-label="${esc(t('drawLuckTitle'))}">
    <header class="draw-sec-head"><span class="draw-num">01</span><h3>${t('drawLuckTitle')}</h3></header>
    <p class="draw-luck-basis">${esc(Lk.basis)}</p>
    <div class="draw-chips">
      <div class="draw-chip"><small>${t('drawLuckColor')}</small><span class="draw-chip-val"><i class="draw-swatch" style="--sw:${Lk.swatch}" aria-hidden="true"></i><b>${esc(Lk.color)}</b></span></div>
      <div class="draw-chip"><small>${t('drawLuckDir')}</small><span class="draw-chip-val"><b>${esc(Lk.dir)}</b></span></div>
      <div class="draw-chip"><small>${t('drawLuckNum')}</small><span class="draw-chip-val draw-nums">${Lk.numbers.map(n => `<b>${String(n).padStart(2, '0')}</b>`).join('')}</span></div>
      <div class="draw-chip"><small>${t('drawLuckTime')}</small><span class="draw-chip-val"><b>${esc(Lk.time)}</b></span></div>
      <div class="draw-chip wide"><small>${t('drawLuckItem')}</small><span class="draw-chip-val"><b>${esc(Lk.item)}</b></span></div>
    </div>
  </section>`;
  const animal = `<section class="draw-sec draw-animal" aria-label="${esc(t('drawAnimalTitle'))}">
    <header class="draw-sec-head"><span class="draw-num">02</span><h3>${t('drawAnimalTitle')}</h3></header>
    <div class="draw-art-head"><span class="draw-art-img">${luckImg('animal', An.idx)}</span><div class="draw-art-meta"><strong class="draw-art-name">${esc(An.name)}</strong><span class="draw-badge draw-badge-${An.link}">${esc(An.badge)}</span>${An.sub ? `<p class="draw-art-sub">${esc(An.sub)}</p>` : ''}</div></div>
    <p class="draw-read">${esc(An.overall)}</p>
    <dl class="draw-tips"><div><dt>${t('drawAnimalPeople')}</dt><dd>${esc(An.people)}</dd></div><div><dt>${t('drawCare')}</dt><dd>${esc(An.care)}</dd></div></dl>
    <p class="draw-key"><small>${t('drawKeyword')}</small><b>#${esc(An.keyword)}</b></p>
  </section>`;
  const sign = `<section class="draw-sec draw-sign" aria-label="${esc(t('drawSignTitle'))}">
    <header class="draw-sec-head"><span class="draw-num">03</span><h3>${t('drawSignTitle')}</h3></header>
    <div class="draw-art-head"><span class="draw-art-img">${luckImg('sign', Sg.idx)}</span><div class="draw-art-meta"><strong class="draw-art-name">${esc(Sg.name)}</strong><span class="draw-moon-chip">${esc(Sg.moonPhase)} · ${esc(Sg.moonSign)}</span>${Sg.sub ? `<p class="draw-art-sub">${esc(Sg.sub)}</p>` : ''}</div></div>
    <p class="draw-read">${esc(Sg.flow)}</p>
    <dl class="draw-tips"><div><dt>${t('drawSignFocus')}</dt><dd>${esc(Sg.focus)}</dd></div><div><dt>${t('drawCare')}</dt><dd>${esc(Sg.care)}</dd></div></dl>
  </section>`;
  const tarot = `<section class="draw-sec draw-tarot" aria-label="${esc(t('drawTarotTitle'))}">
    <header class="draw-sec-head"><span class="draw-num">04</span><h3>${t('drawTarotTitle')}</h3></header>
    <div class="draw-tarot-row">${img(`tarot/${String(d.tarot).padStart(2, '0')}-s`, Tr.name)}<div class="draw-tarot-meta"><small class="result-kicker">${ROMAN[d.tarot]}</small><strong class="draw-art-name">${esc(Tr.name)}</strong><span class="chip">${esc(Tr.keyword)}</span><p class="draw-read">${esc(Tr.advice)}</p></div></div>
    ${Tr.extra ? `<p class="draw-read">${esc(Tr.extra)}</p>` : ''}
    <div class="draw-energy"><h4 class="draw-sub-label">${t('fiveEnergy')}</h4>${energyBars(d.energy)}<p class="draw-read draw-energy-line">${Tr.energyTop} ${Tr.energyLack} <b>${Tr.lackTip}</b></p></div>
  </section>`;
  return `<div class="draw-bundle">${summary}${luck}${animal}${sign}${tarot}</div>`;
}
export function result(kind, d) {
  const s = sceneData(d), R = L.rel[d.rel]; let main = '';
  if (kind === 'draw') main = drawMain(d);
  if (kind === 'frequency') main = `<div class="result-kicker">${t('signalN', { n: 5 })}</div><h2>${s.theme}</h2>${signalLines(d)}${axisBars([...(d.type ? [{ axes: state.profile.axes, color: '#a9adbd', label: t('usual') }] : []), { axes: d.axes, color: '#f45f53', label: t('today') }], 'big')}<p class="muted">${t('freqNote')}</p><h3 class="mini">${t('fiveEnergy')}</h3>${energyBars(d.energy)}<p class="result-desc">${t('energyTop', { x: L.elements[ELEMENTS[d.top]] })} ${t('energyLack', { x: L.elements[ELEMENTS[d.lack]] })} <b>${L.elementTip[ELEMENTS[d.lack]]}</b></p>`;
  if (kind === 'cookie') main = `<div class="result-kicker">${t('cookieTag')}</div><h2>${s.cookie}</h2>`;
  if (kind === 'tarot') main = `<div class="result-card">${img(`tarot/${String(d.tarot).padStart(2, '0')}-s`, L.tarot[d.tarot][0])}<div><div class="result-kicker">${ROMAN[d.tarot]}</div><h2>${L.tarot[d.tarot][0]}</h2><p class="chip">${L.tarot[d.tarot][1]}</p><p class="result-desc strong">${L.tarot[d.tarot][2]}</p></div></div>${longCard(d.tarot)}<div class="more-cards"><a class="secondary-button small-button" href="#spread/2">${t('spread2')} ›</a><a class="secondary-button small-button" href="#spread/3">${t('spread3')} ›</a></div>`;
  if (kind === 'numbers') main = `<div class="result-kicker">${t('numbersShort')}</div><div class="number-row">${d.numbers.map(n => `<span class="number-ball">${String(n).padStart(2, '0')}</span>`).join('')}</div><p class="result-desc">${t('numbersNote')}</p>`;
  const el = RITUAL_ELEMENT[kind], n = RITUALS.filter(k => isDone(k)).length, guest = !member() && cloud.on;
  const nudge = guest && NUDGE_KINDS.includes(kind) && !nudgeClosed(kind) ? guestNudge(kind) : '';
  const hint = guest && !NUDGE_KINDS.includes(kind) ? `<div class="save-hint"><p>${t('loginWhy')}</p>${loginButton()}${charmFunnelForResult(kind, d)}</div>` : '';
  return `${main}${nudge}<p class="gain"><i class="dot" style="background:${ELEMENT_COLOR[el]}"></i><b>${L.elements[el]} +1</b> ${n === 5 ? t('full') : t('orbs', { n })}</p><div class="button-row">${btn(t('shareFriend'), 'share', 'primary-button small-button')}<button class="secondary-button small-button" data-action="image">${t('imageBtn')}</button></div><div class="button-row"><button class="secondary-button small-button" data-action="video">${t('videoBtn')}</button><a class="secondary-button small-button" href="#${kind === 'draw' ? 'friends' : 'records'}">${kind === 'draw' ? t('toFriends') : t('toRecords')} ›</a></div><p class="export-status" id="exportStatus" role="status"></p>${hint}<button class="text-link" data-action="replay">${t('replay')}</button>`;
}

// ---------------------------------------------------------------- me
const matches = id => { const c = TYPES[id], flip = x => ({ O: 'I', I: 'O', D: 'R', R: 'D', H: 'L', L: 'H', F: 'P', P: 'F' }[x]); const by = code => TYPE_IDS.find(k => TYPES[k] === code); return { best: by(flip(c[0]) + c[1] + c[2] + flip(c[3])), same: by(c[0] + c[1] + c[2] + flip(c[3])) }; };
export function typeCard(id, actions = '', axes) {
  const x = L.types[id], m = matches(id);
  const sub = state.profile.type === id ? subChip(id, state.profile.sub) : '';
  return `<section class="type-card tc-poster" style="--bg:${TYPE_COLOR[id]}">
    <div class="tc-hero">
      <div class="tc-art">${vibeImg(id)}</div>
      <div class="tc-head">
        <div class="tc-brand"><img src="daily-play/assets/charm/tl-seal.webp" alt="" width="20" height="20"><span>TODAYLUCK · TYPE CARD</span></div>
        <strong class="type-display tc-code">${id}</strong>
        <div class="tc-pills"><span class="tc-chip-lime">${coded(id, axes)}</span>${sub}</div>
        <h2 class="tc-title">${x[0]}</h2>
      </div>
    </div>
    <div class="tc-body">
      <p class="tc-lead">${x[1]}</p>
      <p class="tc-desc">${x[2]}</p>
      <div class="tc-traits">
        <div class="tc-trait tc-t1"><span>✨ ${t('strengths')}</span><b>${x[3]}</b></div>
        <div class="tc-trait tc-t2"><span>⚡ ${t('shade')}</span><b>${x[4]}</b></div>
        <div class="tc-trait tc-t3"><span>🌱 ${t('tip')}</span><b>${x[5]}</b></div>
      </div>
      <div class="tc-matches">
        <a class="tc-match" href="#type/${m.best}"><small>${t('bestMatch')}</small><b>${typeFull(m.best)} →</b></a>
        <a class="tc-match" href="#type/${m.same}"><small>${t('sameKind')}</small><b>${typeFull(m.same)} →</b></a>
      </div>
      <div class="tc-actions">${actions}</div>
    </div>
  </section>`;
}
export function me() {
  const p = state.profile, peer = peerView(), td = state.days[today()], layers = [{ axes: p.axes, color: '#243ed3', label: t('byMe'), ok: p.type }, { axes: peer?.axes, color: '#8fbe17', label: t('byFriends'), ok: peer }, { axes: td?.axes, color: '#f45f53', label: t('todayMe'), ok: isDone('draw') && td?.axes }].filter(x => x.ok), met = metTypes(), n = Object.keys(met).length;
  return `<section class="subpage"><h1 class="subpage-title">${t('meTitle')}</h1><p class="subpage-lead">${t('meLead')}</p>
    ${p.type ? typeCard(p.type, `<div class="button-row">${btn(t('shareFriend'), 'share-type', 'primary-button small-button')}<button class="secondary-button small-button" data-route="${state.tests.check ? 'quiz/result' : 'quiz'}">${state.tests.check ? t('seeAgain') : t('quizAgain')}</button></div>`, p.axes) : `<div class="start-card">${identity()}<div class="button-row"><button class="primary-button" data-route="quiz">${t('quizCta')} ${arrow}</button><button class="secondary-button" data-action="profile">${t('profileTitle')}</button></div></div>`}
    ${loveIndexCard()}
    ${rarityEntry()}
    ${fullReportCard()}
    <section class="report-section"><h2>${t('checkTitle')}</h2><p class="muted">${t('checkLead')}</p>${checkCards()}</section>
    <div class="home-cards">${layers.length ? card(`${t('byMe')} · ${t('byFriends')} · ${t('todayMe')}`, axisBars(layers, 'big') + (peer ? '' : `<p class="muted">${t('answersNone')}</p><button class="secondary-button small-button" data-route="friends">${t('inviteCta')}</button>`)) : ''}
    </div>
    <section class="report-section"><h2>${t('atlas')}</h2><div class="report-grid">${Object.entries(REPORTS).map(([id, k]) => `<a class="report-link" href="#report/${id}"><h3>${t(k)}</h3>${img(THUMB[id], '', 'class="report-thumb"')}<strong>›</strong></a>`).join('')}</div></section>
    <section class="report-section"><h2>${t('allTypes')}</h2><p class="muted">${t('collected', { n })}</p><div class="type-grid">${TYPE_IDS.map(id => `<a href="#type/${id}" class="${met[id] || id === p.type ? '' : 'off'}">${vibeImg(id, true, 'loading="lazy"')}<b>${id}</b><em>${letters(id)}</em><span>${typeName(id)}</span></a>`).join('')}</div></section>
    <p class="muted center">${t('settingsMoved')} <a class="text-link" href="#mypage">${t('myPage')} ›</a></p></section>`;
}
// ---------------------------------------------------------------- my page
const known = () => member() || (!!state.uid && !cloud.settled); // signed in, or still checking a device that was
const myName = () => state.profile.name || cloud.user?.displayName || '';
const avatar = () => { const id = state.profile.type; return `<span class="avatar" ${id ? `style="background:${TYPE_COLOR[id]}"` : ''} aria-hidden="true">${id ? `<img src="${A}vibe/${id}-s.webp" alt="">` : esc((myName().trim()[0] || '☺').toUpperCase())}</span>`; };
export const authBox = () => known() ? `<a class="my-chip" href="#mypage" aria-label="${t('myPage')}">${avatar()}<b>${t('myPage')}</b></a>` : cloud.on ? `${btn(t('logIn'), 'signin', 'auth-link desk-only')}${btn(t('signUp'), 'signup', 'auth-join desk-only')}${btn(lang === 'ko' ? '로그인 / 가입' : t('logIn'), 'signin', 'auth-join mob-auth-btn')}` : '';
export { loginButton };
export const authForm = join => `<h2 id="dialogTitle">${t(join ? 'signUpTitle' : 'logInTitle')}</h2><p>${t(join ? 'signUpLead' : 'logInLead')}</p>${join ? `<ul class="perks">${t('perks').map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${loginButton()}${join ? `<p class="fine-print">${t('signUpNote')} ${btn(t('privacy'), 'privacy', 'text-link')}</p>` : ''}<p class="auth-switch">${t(join ? 'haveAccount' : 'noAccount')} ${btn(t(join ? 'logIn' : 'signUp'), join ? 'signin' : 'signup', 'text-link')}</p>`;
export function myPage(arch) {
  const p = state.profile, el = p.birth ? ELEMENTS[stemElement(pillars(p.birth, p.time, p.zone).day[0])] : '', made = cloud.user?.metadata?.creationTime, settings = `<section class="report-section"><h2>${t('settings')}</h2>${account(el)}</section>`;
  if (!known()) return `<section class="subpage"><h1 class="subpage-title">${t('myPage')}</h1><div class="card my-guest"><h2>${t('myPageGuest')}</h2><ul class="perks">${t('perks').map(x => `<li>${x}</li>`).join('')}</ul><div class="button-row">${btn(t('signUp'), 'signup', 'primary-button')}${btn(t('logIn'), 'signin', 'secondary-button')}</div></div>${fullReportCard()}<div class="routine-slot" data-where="mypage">${routineCard()}</div>${keptDays('all').length ? archive(arch) : ''}${settings}</section>`;
  const stats = [[playedDays().length, 'statDays', 'records'], [streakNow(), 'statStreak', 'records'], [`${Object.keys(metTypes()).length}/16`, 'statTypes', 'me'], [`${Object.keys(state.badges).length}/${Object.keys(L.badges).length}`, 'statBadges', 'records'], [cloud.friends?.length ?? '–', 'statFriends', 'friends']];
  return `<section class="subpage"><h1 class="subpage-title">${t('myPage')}</h1>
    ${p.birth ? '' : `<div class="card my-welcome"><p><b>${t('newMember')}</b></p>${btn(`${t('fillProfile')} ${arrow}`, 'begin', 'primary-button small-button')}</div>`}
    <div class="card my-head">${avatar()}<div><h2>${who(myName())}</h2><p class="muted">${[cloud.user?.email, made && t('joinedOn', { date: fmtDate(new Date(made).toISOString().slice(0, 10), { year: 'numeric', month: 'long', day: 'numeric' }) })].filter(Boolean).map(esc).join('<br>')}</p></div>${p.type ? `<a class="my-type" href="#me"><strong>${p.type}</strong><span>${named(p.type)}</span></a>` : `<button class="secondary-button small-button" data-route="quiz">${t('quizCta')}</button>`}</div>
    <div class="my-stats">${stats.map(([n, k, r]) => `<a href="#${r}"><strong>${n}</strong><span>${t(k)}</span></a>`).join('')}</div>
    ${fullReportCard()}
    <div class="routine-slot" data-where="mypage">${routineCard()}</div>
    <section class="report-section"><div class="row-head"><h2>${t('flCards')}</h2>${btn(t('flFix'), 'begin-again', 'text-link')}</div>${myCards()}</section>
    <div class="home-cards">${card(t('todayMe'), `${orbs(today())}${shownToday() ? `<div class="peer-head">${vibeImg(shownToday(), true)}<div><strong>${shownToday()}</strong><b>${named(shownToday())}</b></div></div>` : `<button class="primary-button small-button" data-route="draw">${t('drawBtn')} ${arrow}</button>`}`)}${card(t('insight'), insight())}</div>
    ${archive(arch)}${settings}</section>`;
}
function account(el) {
  const st = { synced: t('synced'), syncing: t('syncing'), offline: t('offline'), guest: t('guestNote') }[cloud.status];
  return `<div class="account"><div class="card"><p><b>${member() ? t('loggedAs', { name: who(state.profile.name || cloud.user.displayName) }) : t('guestNote')}</b></p>${member() ? `<p class="muted" id="syncLine">${st}</p>${btn(t('logout'), 'logout', 'secondary-button small-button')}` : cloud.on ? `<p class="muted">${t('loginWhy')}</p>${loginButton()}` : ''}</div>
    <div class="card list">${btn(`<span>${t('profileTitle')}</span><b>${state.profile.birth ? `${L.elements[el]} · ` : ''}${t('edit')} ›</b>`, 'profile', '')}<label><span>${t('language')}</span><select id="langSelect">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${v}</option>`).join('')}</select></label>${btn(`<span>${t('reminder')}</span><b>↓</b>`, 'reminder', '')}<button type="button" data-action="install" id="installButton" ${window.installEvent ? '' : 'hidden'}><span>${t('install')}</span><b>＋</b></button>${btn(`<span>${t('exportData')}</span><b>↓</b>`, 'export', '')}${btn(`<span>${t('privacy')}</span><b>›</b>`, 'privacy', '')}${btn(`<span class="danger">${member() ? t('deleteAccount') : t('wipeLocal')}</span><b>›</b>`, 'delete', '')}</div></div>`;
}
export function typePage(id) { const n = metTypes()[id]; return `<section class="subpage"><nav class="breadcrumb"><a href="#me">${t('navMe')}</a><span>›</span><span>${t('allTypes')}</span></nav>${typeCard(id, `<p class="muted">${n ? t('metDays', { n }) : t('notYet')}</p>`)}<div class="type-grid small">${TYPE_IDS.map(k => `<a href="#type/${k}" ${k === id ? 'aria-current="true"' : ''}>${vibeImg(k, true, 'loading="lazy"')}<b>${k}</b><em>${letters(k)}</em></a>`).join('')}</div></section>`; }

// ---------------------------------------------------------------- questions
export function quizPage(q, invite) {
  const i = q.i, n = q.order.length, id = q.order[i], long = q.mode === 'core' || q.mode === 'deep', text = q.mode === 'daily' ? L.check.daily[Math.floor(id / 6)][id % 6] : long ? L.check.facets[Math.floor(id / 5)][3 + id % 5] : `<small>${L.peer.rel[q.rel][2][id][0]}</small>${L.peer.rel[q.rel][2][id][1]}`;
  return `<section class="subpage quiz"><h1 class="quiz-title">${invite ? t('quizPeerTitle', { name: who(invite.name) }) : t({ daily: 'c12', core: 'c48', deep: 'c120' }[q.mode])}</h1><p class="subpage-lead">${invite ? `<b class="rel-chip">${RELS[q.rel]} ${L.peer.rel[q.rel][0]}</b> ${t('rlLead', { name: who(invite.name) })}` : t(q.mode === 'daily' ? 'c12Ask' : 'c48Ask')}</p><div class="progress"><i style="width:${i / n * 100}%"></i></div><p class="muted">${i + 1} / ${n}</p><h2 class="statement" tabindex="-1">${text}</h2><div class="scale">${t('agree5').map((a, k) => `<button type="button" data-answer="${k + 1}" aria-pressed="${q.a[q.order[i]] === k + 1}"><i style="--s:${[1, .78, .56, .78, 1][k]};--c:${k < 2 ? '#f45f53' : k > 2 ? '#8fbe17' : '#b9b9b9'}"></i><span>${a}</span></button>`).join('')}</div>${i ? btn(`← ${t('back')}`, 'quiz-back', 'text-link') : ''}${long ? `<p class="fine-print">${t('savedStep')}</p>` : ''}</section>`;
}
// ---------------------------------------------------------------- Daily 12, Detailed 48, Deep 120
let drafts = { core: '', deep: '' };
const answered = (text, from) => [...text].filter((c, i) => c !== '0' && (from === 'core') === (i % 5 < 2)).length;
export function checkCards() {
  const done = state.tests.check, score = done && scoreCheck(done.a), self = state.days[today()]?.self;
  const step = (key, mode, n, total, finished, locked) => { const on = drafts[mode] ? answered(drafts[mode], mode) : 0; return `<article class="card check-card"><p class="check-time">${t(key + 'Time')}</p><h3>${t(key)}${finished ? ' <i>✓</i>' : ''}</h3><p>${t(key + 'Desc')}${mode === 'deep' && !finished ? ` ${t('c120Less')}` : ''}</p><div class="button-row">${on ? `<a class="primary-button small-button" href="#quiz/${mode}">${t('goOn', { n: on, m: total })}</a>` : finished ? `<a class="primary-button small-button" href="#quiz/${mode === 'daily' ? 'daily' : 'result'}">${t('seeAgain')}</a>${btn(t('redo'), 'check-redo', 'secondary-button small-button', `data-mode="${mode}"`)}` : `<a class="primary-button small-button" href="#quiz/${mode}">${t('start')} ${arrow}</a>`}</div></article>`; };
  return `<div class="check-cards">${step('c12', 'daily', 0, 12, !!self)}${step('c48', 'core', 0, 48, score?.core)}${step('c120', 'deep', 0, 72, score?.deep)}</div>`;
}
export function setDrafts(x) { drafts = x; }
export const checkPage = () => `<section class="subpage"><h1 class="subpage-title">${t('checkTitle')}</h1><p class="subpage-lead">${t('checkLead')}</p>${checkCards()}<p class="fine-print">${t('ownNote')}</p></section>`;
export function dailyCard() { const x = state.days[today()]?.self; return `<section class="card daily-check">${x ? `${vibeImg(x.type, true)}<div><h2>${t('dayResult')}</h2><p><b>${coded(x.type, x.axes)}</b> · ${typeName(x.type)}</p></div>` : `<div><h2>${t('c12')}</h2><p>${t('c12Desc')}</p></div>`}<a class="${x ? 'secondary-button' : 'primary-button'} small-button" href="#quiz/daily">${x ? t('seeAgain') : `${t('start')} ${arrow}`}</a></section>`; }
export function dailyDone() {
  const x = state.days[today()].self, p = state.profile, base = p.axes?.some(Boolean) ? p.axes : null, d = base ? x.axes.map((v, i) => v - base[i]) : [], m = d.reduce((k, v, i) => Math.abs(v) > Math.abs(d[k]) ? i : k, 0);
  const past = Object.keys(state.days).filter(k => state.days[k].self).sort().slice(-7);
  return `<section class="subpage"><p class="result-kicker">${t('dayResult')}</p>${typeCard(x.type, `<div class="button-row">${btn(t('shareFriend'), 'share-day', 'primary-button small-button')}${btn(t('redo'), 'check-redo', 'secondary-button small-button', 'data-mode="daily"')}</div>`, x.axes)}
    <div class="home-cards">${card(p.type ? t('usualIs', { x: `${letters(p.type)} · ${p.type}` }) : t('c48'), p.type ? `<p class="strong">${p.type === x.type ? t('daySame') : t('dayMoved', { x: L.axes[m][d[m] > 0 ? 0 : 1] })}</p>${axisBars([{ axes: base, color: '#a9adbd', label: t('usual') }, { axes: x.axes, color: '#f45f53', label: t('today') }], 'big')}` : `<p>${t('dayFirst')}</p><a class="primary-button small-button" href="#quiz/core">${t('c48')} ${arrow}</a>`)}
    ${card(t('dayTrend'), `<div class="trend">${past.map(k => `<div>${vibeImg(state.days[k].self.type, true, 'loading="lazy"')}<b>${letters(state.days[k].self.type)}</b><span>${fmtDate(k, { month: 'numeric', day: 'numeric' })}</span></div>`).join('')}</div>`)}</div></section>`;
}
export function checkResult() {
  const s = scoreCheck(state.tests.check.a), id = typeFromAxes(s.axes, state.profile.type), n = nuance(s.axes), C = L.check, deep = C.deep[TYPE_IDS.indexOf(id)], code = letters(id), side = i => s.axes[i] > 0 || (s.axes[i] === 0 && code[i] === 'ENFP'[i]) ? 0 : 1, PAIR = ['EI', 'NS', 'FT', 'PJ'];
  const other = n && typeFromAxes(s.axes.map((v, i) => i === n.axis ? (n.side ? -1 : 1) : v || (side(i) ? -1 : 1)), id);
  const power = `<div class="power">${s.axes.map((v, i) => { const k = side(i), pc = Math.round(50 + Math.abs(v) * 50); return `<div class="power-row"><span class="${k ? '' : 'on'}"><b>${PAIR[i][0]}</b>${L.axes[i][0]}</span><div class="power-bar" role="img" aria-label="${PAIR[i][k]} ${pc}%"><i style="width:${pc}%;${k ? 'right' : 'left'}:0"></i><em style="${k ? 'right' : 'left'}:10px">${pc}%</em></div><span class="${k ? 'on' : ''}"><b>${PAIR[i][1]}</b>${L.axes[i][1]}</span></div>`; }).join('')}</div><p class="strong">${n ? t('between', { a: code, b: letters(other), x: L.axes[n.axis][n.side] }) : t('clear')}</p>`;
  const odd = s.facets.map((v, f) => [f, v]).filter(([f, v]) => Math.abs(v) >= .3 && (v > 0 ? 0 : 1) !== side(Math.floor(f / 6))).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4);
  const facet = (f, v) => { const r = C.facets[f]; return `<div class="facet"><h4>${r[0]}</h4><div class="axis"><span class="${v > 0 ? 'on' : ''}">${r[1]}</span><div class="axis-line"><i style="left:${50 - v * 46}%;background:#243ed3"></i></div><span class="${v < 0 ? 'on' : ''}">${r[2]}</span></div>${v ? `<p>${r[v > 0 ? 8 : 9]}</p>` : ''}</div>`; };
  const totalQ = s.deep ? 120 : 48;
  const confLabel = s.deep ? '정밀 분석 · 120문항 완료' : '심화 분석 · 48문항 완료';
  const summaryBand = `<div class="cr-meta-band"><div><b>${code}</b><span>${confLabel} · ${state.tests.check.at.replaceAll('-', '.')}</span></div><div class="cr-meta-badges"><span>4대 성향 축</span><span>24개 세부 지표</span><span>${['변동형', '균형형', '일관형'][s.steady] || '균형형'}</span></div></div>`;
  const deepCards = `<section class="report-section"><h2 class="cr-sec-title">핵심 4영역 성향 리포트</h2><div class="home-cards">${['deepLove', 'deepWork', 'deepStress', 'deepGrow'].map((k, i) => card(t(k), `<p class="cr-deep-copy">${deep[i]}</p>`)).join('')}</div></section>`;
  const oddCard = card(t('surprise'), odd.length ? `<p class="muted">${t('surpriseNote', { c: code })}</p><div class="facets">${odd.map(([f, v]) => facet(f, v)).join('')}</div>` : `<p>${t('noSurprise')}</p>`, 'wide odd-card');
  const facetSection = `<section class="report-section"><h2 class="cr-sec-title">${t('facetTitle')} <small class="cr-sub-count">(24개 세부 지표 · ${totalQ}문항 기준)</small></h2>${[0, 1, 2, 3].map(ax => `<details class="card facet-group" ${ax ? '' : 'open'}><summary><b>${PAIR[ax]}</b> ${L.axes[ax][0]} · ${L.axes[ax][1]}</summary><div class="facets">${s.facets.slice(ax * 6, ax * 6 + 6).map((v, k) => facet(ax * 6 + k, v)).join('')}</div></details>`).join('')}</section>`;
  const nextLinks = `<section class="card wide cr-next"><h3>이 결과와 이어서 보기</h3><div class="button-row"><a class="primary-button small-button" href="#love">나의 연애 온도 재기 →</a><a class="secondary-button small-button" href="#report/saju">사주·오행과 합쳐 보기</a><a class="secondary-button small-button" href="#report/full">AI 종합 분석 리포트</a></div></section>`;
  return `<section class="subpage check-result"><p class="result-kicker">${t(s.deep ? 'c120' : 'c48')} · ${state.tests.check.at.replaceAll('-', '.')}</p>${summaryBand}${typeCard(id, `<div class="button-row">${btn(t('shareFriend'), 'share-type', 'primary-button small-button')}<a class="secondary-button small-button" href="#rarity">${t('rarityCta')}</a><a class="secondary-button small-button" href="#quiz">${t('redo')}</a></div>`, s.axes)}
    ${loveIndexCard()}
    ${card(t('strength'), power, 'wide')}
    ${deepCards}
    ${oddCard}
    ${facetSection}
    ${card(t('steady'), `<p>${t(['steadyLow', 'steadyMid', 'steadyHigh'][s.steady])}</p>`, 'wide')}
    ${s.deep ? '' : `<section class="card wide go-deep"><h2>${t('c120')}</h2><p>${t('c120Desc')} ${t('c120Less')}</p><a class="primary-button" href="#quiz/deep">${t('goDeep')} ${arrow}</a></section>`}
    ${nextLinks}
    <p class="fine-print">${t('ownNote')}</p></section>`;
}

// ---------------------------------------------------------------- friends
export function friends(link) {
  if (!member()) return `<section class="subpage"><h1 class="subpage-title">${t('friendsTitle')}</h1><div class="friends-layout"><div class="friends-question"><div class="question-mark">?</div><p>${t('byFriends')}</p></div><div class="friends-copy">${img('friends', '', 'class="friend-photo"')}<h2>${t('friendsLead')}</h2><p>${t('needLogin')} ${t('loginWhy')}</p>${cloud.on ? loginButton() : `<p class="muted">${t('cloudOff')}</p>`}<a class="secondary-button" href="#report/compat">${t('compatTitle')} ›</a></div></div></section>`;
  const peer = peerView(), mine = state.profile.axes, d = today(); let gap = '';
  if (peer && state.profile.type) { const diff = peer.axes.map((x, i) => Math.abs(x - mine[i])), nm = i => `${L.axes[i][0]}–${L.axes[i][1]}`; gap = `<p>${t('gapSame', { x: nm(diff.indexOf(Math.min(...diff))) })}<br>${t('gapDiff', { x: nm(diff.indexOf(Math.max(...diff))) })}</p>`; }
  const fr = cloud.friends;
  return `<section class="subpage"><h1 class="subpage-title">${t('friendsTitle')}</h1><p class="subpage-lead">${t('friendsLead')}</p><div class="home-cards">
    ${card(t('inviteLink'), `<p class="muted">${t('inviteText')}</p>${link ? `<input class="link-box" readonly value="${esc(link)}" aria-label="${t('inviteLink')}">` : ''}${btn(`${t('inviteCta')} ↗`, 'invite')}${link ? btn(t('inviteNew'), 'invite-new', 'text-link') : ''}`)}
    ${card(t('peerResult'), peer ? `<div class="peer-head">${vibeImg(peer.type, true)}<div><strong>${letters(peer.type)}</strong><b>${coded(peer.type, peer.axes)}</b><span>${typeName(peer.type)}</span><span class="muted">${t('answersN', { n: peer.n })}</span></div></div>${axisBars([...(state.profile.type ? [{ axes: mine, color: '#243ed3', label: t('byMe') }] : []), { axes: peer.axes, color: '#8fbe17', label: t('byFriends') }])}${gap}` : `<p class="muted">${cloud.answers ? t('answersNone') : t('loading')}</p>`)}</div>
    ${peer ? seenBy() : ''}
    <section class="report-section"><h2>${t('friendList', { n: fr?.length ?? '…' })}</h2>${fr?.length ? `<div class="friend-grid">${fr.map(f => { const on = f.today?.date === d && f.today.mode, show = on ? f.today.mode : f.type; return `<article class="friend">${show ? vibeImg(show, true) : '<div class="blank">?</div>'}<div><b>${who(f.name)}</b><span>${on ? `${t('today')} ${typeFull(f.today.mode)}` : t('friendNotYet')}</span><div class="friend-actions">${f.type ? btn(t('chemWith', { name: who(f.name) }), 'chem', 'text-link', `data-uid="${f.uid}"`) : ''}${btn(cloud.sent[f.uid] ? t('sentToday') : t('sendEnergy'), 'poke', 'text-link', `data-uid="${f.uid}" ${cloud.sent[f.uid] ? 'disabled' : ''}`)}${btn(t('removeFriend'), 'unfriend', 'text-link dim', `data-uid="${f.uid}"`)}</div></div></article>`; }).join('')}</div>` : `<p class="muted">${fr ? t('friendEmpty') : t('loading')}</p>`}</section></section>`;
}
// ---- what each kind of friend sees. Answers from before relationships existed have none, and count as no group.
const relOf = a => Object.hasOwn(RELS, a.r || '') ? a.r : '';
const seen = list => { const axes = averageAxes(list.map(a => scoreQuiz(a.a))); return { axes, type: typeFromAxes(axes, state.profile.type) }; };
function seenBy() {
  const groups = Object.keys(RELS).map(k => [k, cloud.answers.filter(a => relOf(a) === k)]).filter(x => x[1].length);
  return `<section class="report-section"><h2>${t('rlDiff')}</h2>${groups.length ? `<div class="seen-grid">${groups.map(([k, list]) => { const s = seen(list); return `<article class="card seen"><small>${RELS[k]} ${L.peer.rel[k][1]} · ${t('rlCount', { n: list.length })}</small>${vibeImg(s.type, true, 'loading="lazy"')}<strong>${letters(s.type)}</strong><b>${coded(s.type, s.axes)}</b></article>`; }).join('')}</div>` : ''}${groups.length < 2 ? `<p class="muted">${t('rlOne')}</p>` : ''}
    <h3 class="mini">${t('rlWho')}</h3><div class="who-list">${cloud.answers.slice(0, 60).map(a => { const k = relOf(a), s = seen([a]); return `<button type="button" data-action="answer" data-id="${esc(a.id)}"><i aria-hidden="true">${RELS[k] || '🙂'}</i><span><b>${who(a.name)}</b><small>${k ? L.peer.rel[k][0] : t('someone')}</small></span><strong>${letters(s.type)}</strong><em aria-hidden="true">›</em></button>`; }).join('')}</div></section>`;
}
export function answerBox(a) {
  const k = relOf(a), s = seen([a]), lines = a.a.map((v, i) => v === 5 ? i : -1).filter(i => i >= 0).slice(0, 4);
  return `<h2 id="dialogTitle">${t('rlSaw', { name: who(a.name) })}</h2><div class="peer-head">${vibeImg(s.type, true)}<div><strong>${letters(s.type)}</strong><b>${coded(s.type, s.axes)}</b><span>${typeName(s.type)}</span>${k ? `<span class="rel-chip">${RELS[k]} ${L.peer.rel[k][0]}</span>` : ''}</div></div>${axisBars([...(state.profile.type ? [{ axes: state.profile.axes, color: '#243ed3', label: t('byMe') }] : []), { axes: s.axes, color: '#8fbe17', label: a.name || t('someone') }])}${lines.length ? `<h3 class="mini">${t('rlStrong')}</h3><ul class="strong-list">${lines.map(i => k ? `<li><small>${L.peer.rel[k][2][i][0]}</small>${L.peer.rel[k][2][i][1]}</li>` : `<li>${L.quiz[i]}</li>`).join('')}</ul>` : ''}`;
}
export function chemCard(a, b, nameB) {
  const c = chemistry(a, b); return `<div class="chem"><div class="chem-score"><strong>${c.score}</strong><span>/ 100</span></div><p class="strong">${c.el ? L.chem.el[c.el] : ''}</p>${axisBars([{ axes: a.axes, color: '#243ed3', label: t('me') }, { axes: b.axes, color: '#f45f53', label: nameB }])}<div class="chem-cols"><div><h4>${t('chemSame')}</h4><ul>${c.same.map((s, i) => s ? `<li>${L.chem.same[i]}</li>` : '').join('') || '<li>–</li>'}</ul></div><div><h4>${t('chemDiff')}</h4><ul>${c.same.map((s, i) => s ? '' : `<li>${L.chem.diff[i]}</li>`).join('') || '<li>–</li>'}</ul></div></div><div class="todo"><small>${t('talkTopic')}</small><strong>${L.chem.topics[(c.score + c.sim) % L.chem.topics.length]}</strong></div><p class="fine-print">${t('funNote')}</p></div>`;
}
export function invitePage(inv) { return inv === undefined ? `<section class="subpage"><p>${t('loading')}</p></section>` : !inv ? `<section class="subpage"><h1 class="quiz-title">${t('inviteGone')}</h1><button class="primary-button" data-route="home">${t('answerNext')} ${arrow}</button></section>` : inv.mine ? `<section class="subpage"><h1 class="quiz-title">${t('inviteMine')}</h1>${btn(`${t('inviteCta')} ↗`, 'invite')}</section>` : `<section class="subpage invite"><div class="friends-question"><div class="question-mark">?</div></div><div><p class="result-kicker">${t('inviteHi', { name: who(inv.name) })}</p><h1 class="quiz-title">${t('inviteQ', { name: who(inv.name) })}</h1><form id="answerStart" novalidate><label class="field">${t('rlNick')}<input name="name" maxlength="20" required value="${esc(state.profile.name)}" autocomplete="nickname"></label><fieldset class="rel-pick"><legend>${t('rlAsk', { name: who(inv.name) })}</legend>${Object.entries(RELS).map(([k, e]) => `<label><input type="radio" name="rel" value="${k}"><span><i aria-hidden="true">${e}</i>${L.peer.rel[k][0]}</span></label>`).join('')}</fieldset><button class="primary-button">${t('rlStart')} ${arrow}</button></form><p class="fine-print">${t('rlNote')}</p></div></section>`; }
export const answerDone = (inv, type) => `<section class="subpage"><p class="result-kicker center">${t('answerThanks')}</p><h1 class="quiz-title center">${t('answerSaw', { name: who(inv.name) })}</h1>${typeCard(type, `<div class="button-row">${btn(t('beFriends', { name: who(inv.name) }), 'befriend', 'primary-button small-button')}<button class="secondary-button small-button" data-route="draw">${t('answerNext')} ${arrow}</button></div>`)}</section>`;

// ---------------------------------------------------------------- records
export function records(view) {
  const [y, m] = view.month.split('-').map(Number), first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), len = new Date(Date.UTC(y, m, 0)).getUTCDate(), td = today(); let cells = '<i></i>'.repeat(first);
  for (let i = 1; i <= len; i++) {
    const d = `${view.month}-${String(i).padStart(2, '0')}`, x = state.days[d], mode = x?.done?.draw ? x.mode : '', mood = x?.mood ? +x.mood : 0, memo = !!(x?.note || '').trim();
    const cls = [d === td ? 'now' : '', mood ? 'has-mood' : '', memo ? 'has-memo' : ''].filter(Boolean).join(' ');
    const label = `${fmtDate(d, { month: 'long', day: 'numeric', weekday: 'short' })}${mood ? ` · ${t('moods')[mood - 1]}` : ''}${memo ? ` · ${x.note}` : ''}`;
    cells += `<button type="button" data-day="${d}" class="${cls}" ${mood ? `style="--mood:${MOOD_COLOR[mood]}"` : ''} aria-pressed="${d === view.day}" aria-label="${esc(label)}" ${d > td ? 'disabled' : ''}>${mode ? vibeImg(mode, true, 'loading="lazy"') : ''}<span>${i}</span>${mood ? '<i class="mood-dot" aria-hidden="true"></i>' : ''}${memo ? '<i class="memo-dot" aria-hidden="true"></i>' : ''}${x ? `<em>${RITUALS.map(k => x.done?.[k] ? `<i style="background:${ELEMENT_COLOR[RITUAL_ELEMENT[k]]}"></i>` : '').join('')}</em>` : ''}</button>`;
  }
  const days = playedDays(), week = Array.from({ length: 7 }, (_, i) => addDays(td, i - 6));
  return `<section class="subpage"><h1 class="subpage-title">${t('recordsTitle')}</h1><p class="subpage-lead">${t('recordsLead')} ${t('daysPlayed', { n: days.length })} · ${t('streakN', { n: streakNow() })}</p><div class="records-layout"><section class="calendar card"><header>${btn('‹', 'month-prev', 'icon-button', `aria-label="${t('calPrev')}"`)}<h2>${fmtDate(view.month + '-01', { year: 'numeric', month: 'long' })}</h2>${btn('›', 'month-next', 'icon-button', `aria-label="${t('calNext')}" ${view.month >= td.slice(0, 7) ? 'disabled' : ''}`)}</header><ul class="mood-legend" aria-label="${t('moodLegend')}">${[1, 2, 3, 4, 5].map(n => `<li style="--mood:${MOOD_COLOR[n]}"><i aria-hidden="true"></i>${t('moodShort')[n - 1]}</li>`).join('')}</ul><div class="cal-week">${t('weekday').map(w => `<span>${w}</span>`).join('')}</div><div class="cal">${cells}</div></section><section class="card">${dayDetail(view.day)}</section></div>
    <div class="home-cards">${recapCard(true)}${card(t('weekEnergy'), `<div class="week">${week.map(d => { const e = state.days[d]?.energy; return `<div><div class="stack" ${e ? `role="img" aria-label="${ELEMENTS.map((k, i) => `${L.elements[k]} ${e[i]}`).join(', ')}"` : ''}>${e ? ELEMENTS.map((k, i) => `<i style="flex:${e[i]};background:${ELEMENT_COLOR[k]}"></i>`).join('') : ''}</div><span>${t('weekday')[new Date(d + 'T12:00:00Z').getUTCDay()]}</span></div>`; }).join('')}</div><p class="legend">${ELEMENTS.map(k => `<span><i style="background:${ELEMENT_COLOR[k]}"></i>${L.elements[k]}</span>`).join('')}</p>`)}${card(t('insight'), insight())}</div>
    <section class="report-section"><h2>${t('badges')}</h2><div class="badges">${Object.entries(L.badges).map(([id, [n, x]]) => `<div class="${state.badges[id] ? 'on' : ''}"><i aria-hidden="true">${{ first: '✦', full: '✺', s3: '3', s7: '7', s30: '30', vibes8: '8', vibes16: '16', mood7: '♥', peer3: '◎', friend3: '∞' }[id]}</i><b>${n}</b><span>${x}</span></div>`).join('')}</div></section></section>`;
}
function dayDetail(d) { const x = state.days[d], q = x?.q && L.questions[+x.q.slice(1).split(':')[0]]; return `<h2 class="day-title">${fmtDate(d)}</h2>${x ? `${x.done?.draw && x.mode ? `<div class="peer-head">${vibeImg(x.mode, true)}<div><strong>${x.mode}</strong><b>${named(x.mode)}</b></div></div>` : ''}${orbs(d)}${x.done?.tarot ? `<p>${t('tarot')} · ${L.tarot[x.tarot][0]}</p>` : ''}${q ? `<p>${q[0]} <b>${q[1 + +x.q.split(':')[1]]}</b></p>` : ''}` : `<p class="muted">${t('dayEmpty')}</p>`}<div class="row-head"><h3 class="mini">${t('moodQ')}</h3><button type="button" class="text-link" data-day="${d}">${t('moodOpen')}</button></div>${moodCard(d)}`; }
function insight() {
  const all = Object.values(state.days), moods = all.filter(x => x.mood), met = Object.entries(metTypes()).sort((a, b) => b[1] - a[1])[0], lines = []; if (met) lines.push(t('insightMode', { x: typeFull(met[0]) }));
  if (moods.length) lines.push(t('insightAvg', { n: (moods.slice(-14).reduce((s, x) => s + x.mood, 0) / Math.min(14, moods.length)).toFixed(1) }));
  const by = {}; for (const x of moods) if (x.energy) { const k = x.energy.indexOf(Math.max(...x.energy)); (by[k] ||= []).push(x.mood); } const avg = Object.entries(by).filter(([, v]) => v.length >= 2).map(([k, v]) => [k, v.reduce((a, b) => a + b) / v.length]).sort((a, b) => b[1] - a[1]);
  if (moods.length >= 7 && avg.length > 1 && avg[0][1] > avg[1][1]) lines.push(t('insightBest', { x: L.elements[ELEMENTS[avg[0][0]]] })); else if (moods.length < 7) lines.push(t('insightNeed', { n: 7 - moods.length }));
  return `<ul class="lines">${lines.map(x => `<li>${x}</li>`).join('')}</ul>`;
}

// ---------------------------------------------------------------- reports
/** One month of the twelve-month flow: the short line stays, and “더 보기” opens the full reading. */
function yearMonthCard(p, y, m, now, curMonth) {
  const D = L.yearDetail, rel = m.rel, v = m.variant, el = stemElement(m.pillar[0]), brEl = BRANCH_EL[m.pillar[1]];
  const pillar = `${STEMS[m.pillar[0]]}${BRANCHES[m.pillar[1]]}`, lucky = String(1 + Math.floor(rng(`${p.birth}/${y}/${m.month}/lucky`)() * 45)).padStart(2, '0');
  const flow = [D.season[m.month - 1], ...D.core[rel][v], D.link[m.link]].join(' '), dom = D.domains[rel][v];
  return `<div class="month-card${y === now && m.month === curMonth ? ' now' : ''}" data-month="${m.month}">
    <div class="month-head"><b>${t('monthN', { n: m.month })}</b><small>${pillar}</small></div>
    <p>${L.year[rel][v]}</p>
    <button type="button" class="month-more" data-action="year-more" data-month="${m.month}" aria-expanded="false" aria-controls="yearDetail-${m.month}" aria-label="${t('yearMoreAria', { n: m.month })}">${t('yearMore')} <span aria-hidden="true">▾</span></button>
    <div class="month-detail" id="yearDetail-${m.month}" hidden>
      <h4>${t('ydFlow')}</h4><p class="yd-flow">${flow}</p>
      <h4>${t('ydGuide')}</h4>
      <dl class="yd-domains"><div><dt>${t('ydWork')}</dt><dd>${dom[0]}</dd></div><div><dt>${t('ydLove')}</dt><dd>${dom[1]}</dd></div><div><dt>${t('ydMoney')}</dt><dd>${dom[2]}</dd></div><div><dt>${t('ydHealth')}</dt><dd>${dom[3]}</dd></div></dl>
      <h4>${t('ydDo')}</h4><ol class="yd-actions">${D.actions[rel][v].map(a => `<li>${a}</li>`).join('')}</ol>
      <h4>${t('ydCare')}</h4><p class="yd-care">${D.caution[rel][v]}</p>
      <h4>${t('ydLucky')}</h4>
      <div class="yd-lucky"><span><small>${t('ydKeyword')}</small><b>${D.keyword[rel][v]}</b></span><span><small>${t('ydColor')}</small><b><i class="yd-swatch" style="background:${ELEMENT_COLOR[ELEMENTS[el]]}" aria-hidden="true"></i>${L.flow.colors[el]}</b></span><span><small>${t('ydNumber')}</small><b class="yd-num">${lucky}</b></span></div>
      <p class="yd-meta">${t('ydPillar', { pillar, god: D.gods[rel] })} · ${t('ydEl', { a: L.elements[ELEMENTS[el]], b: L.elements[ELEMENTS[brEl]] })} · ${t('ydColorLead', { el: L.elements[ELEMENTS[el]] })}</p>
    </div>
  </div>`;
}

// ---------------------------------------------------------------- the composite AI report (#report/full)
const frPrice = () => t('frPrice', { price: REPORT_SKU.price.toLocaleString('en-US') });
const frLockSvg = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M12 3a4 4 0 0 0-4 4v2H6.8A1.8 1.8 0 0 0 5 10.8v8.4A1.8 1.8 0 0 0 6.8 21h10.4a1.8 1.8 0 0 0 1.8-1.8v-8.4A1.8 1.8 0 0 0 17.2 9H16V7a4 4 0 0 0-4-4zm-2 4a2 2 0 1 1 4 0v2h-4V7zm2 6a1.5 1.5 0 0 1 .8 2.77v.73a.8.8 0 0 1-1.6 0v-.73A1.5 1.5 0 0 1 12 13z"/></svg>';
const frTypeImg = type => `vibe/${Object.hasOwn(TYPES, type || '') ? type : 'MOON'}.webp`;
/** Card on #me and #mypage that opens the composite AI report. */
export function fullReportCard() {
  const ent = entitled();
  return `<section class="card fr-entry">
    <div class="fr-entry-copy">
      <p class="eyebrow">${t('frKicker')}</p>
      <h2>${t('frTitle')}</h2>
      <p>${t('fullLead')}</p>
      <div class="fr-entry-row"><span class="fr-badge ${ent ? 'owned' : 'beta'}">${ent ? t('frBadgeOwned') : t('frBadgeBeta')}</span>${SHOW_PRICES ? `<b>${frPrice()}</b>` : ''}</div>
      <a class="primary-button small-button" href="#report/full">${t('frEntryCta')} ${arrow}</a>
    </div>
    <div class="fr-entry-art" aria-hidden="true">
      <img class="fr-entry-tarot" src="${A}tarot-front.webp" alt="" loading="lazy">
      <img class="fr-entry-vibe" src="${A}${frTypeImg(state.profile.type)}" alt="" loading="lazy">
      <img class="fr-entry-saju" src="${A}report-saju.webp" alt="" loading="lazy">
    </div>
  </section>`;
}
const frChip = (href, text, cls = 'miss') => `<a class="fr-chip ${cls}" href="#${href}">${cls === 'ok' ? '<i class="fr-tick" aria-hidden="true">✓</i>' : ''}<span>${text}</span><i class="fr-arr" aria-hidden="true">›</i></a>`;
const frChapterTitle = key => t(['frCh1', 'frCh2', 'frCh3', 'frCh4', 'frCh5'][['core', 'year', 'signs', 'pattern', 'plan'].indexOf(key)] || 'frCh1');
const frChapterNo = (key, i) => { const k = ['core', 'year', 'signs', 'pattern', 'plan'].indexOf(key); return String((k >= 0 ? k : i) + 1).padStart(2, '0'); };
function frResultView(data) {
  const r = data?.report;
  if (!r) return `<section class="fr-result"><div class="fr-result-text"><p class="ai-text">${esc(data?.text || '').replace(/\n+/g, '<br>')}</p><p class="fine-print">${t('aiNote')}</p></div></section>`;
  return `<section class="fr-result">
    <div class="fr-result-head"><p class="fr-result-kicker">${t('frResultKicker', { date: fmtDate(today(), { year: 'numeric', month: 'long', day: 'numeric' }) })}</p>${r.title ? `<h2>${esc(r.title)}</h2>` : ''}${r.summary ? `<p class="fr-summary">${esc(r.summary)}</p>` : ''}</div>
    <div class="fr-result-chapters">${r.sections.map((x, i) => `<article class="fr-section"><span class="fr-sec-n" aria-hidden="true">${frChapterNo(x.key, i)}</span><div><h3>${esc(x.heading || frChapterTitle(x.key))}</h3><p>${esc(x.body).replace(/\n+/g, '<br>')}</p></div></article>`).join('')}</div>
    ${r.actions?.length ? `<div class="fr-actions"><h3>${t('frActionsTitle')}</h3><ol>${r.actions.map(a => `<li>${esc(a)}</li>`).join('')}</ol></div>` : ''}
    ${r.closing ? `<p class="fr-closing">${esc(r.closing)}</p>` : ''}
    <p class="fine-print">${t('aiNote')}</p></section>`;
}
function fullReportBody() {
  const f = reportFacts(), ent = entitled(), rs = fullState, price = frPrice(), hr = reading();
  const miss = (href, label) => frChip(href, label ?? `${t('frMissing')} · ${t('frGoMeasure')}`, 'miss');
  const row = o => `<li class="fr-source ${o.state}" style="--accent:${o.color}">
    <span class="fr-source-thumb">${o.thumbs.map(th => `<img src="${A}${th}" alt="" loading="lazy">`).join('')}</span>
    <div class="fr-source-body">
      <div class="fr-source-head"><b>${o.title}</b><span class="fr-chips">${o.chips}</span></div>
      ${o.line ? `<p class="fr-source-line">${o.line}</p>` : ''}
      ${o.need ? `<p class="fr-need">${o.need}</p>` : ''}
    </div>
  </li>`;
  // --- what goes in: real saves only; anything missing leads straight to where it is measured
  const countsText = f.has.saju ? f.saju.counts.map((n, i) => `${L.elements[ELEMENTS[i]]} ${n}`).join(' ') : '';
  const sajuLine = f.has.saju ? `${t('dayMaster')} ${STEMS[f.saju.pillars.day[0]]} · ${L.elements[ELEMENTS[f.saju.el]]} · ${t('frCounts', { x: countsText })}` : '';
  const yearLine = f.has.year ? `${t('monthN', { n: f.flow.cur.month })} · ${L.year[f.flow.cur.rel][f.flow.cur.variant]}` : '';
  const typeLine = f.rar ? `${f.rar.code} · ${L.rarity.combos[f.sub][0]} · ${t('rankOf64', { n: f.rar.rank })}` : f.has.type ? `${f.type} · ${L.types[f.type][0]}` : '';
  const photoLine = [f.has.palm ? t('frPalmLine', { title: esc(f.palm.title || t('palmTitle')) }) : '', f.has.face ? t('frFaceLine', { title: esc(f.face.title || t('faceTitle')) }) : ''].filter(Boolean).join(' · ');
  const rc = f.recent, recentLine = f.has.recent ? t(rc.moodDays ? 'frRecentSummary' : 'frRecentNoMood', { days: rc.records, tarot: rc.tarot, avg: rc.moodAvg }) : '';
  const sources = [
    row({ title: t('frSourceSaju'), state: f.has.saju ? 'ok' : 'miss', color: '#f45f53', thumbs: ['report-saju.webp'], line: sajuLine, chips: f.has.saju ? frChip('report/saju', t('frSee'), 'ok') : miss('start'), need: f.has.saju ? '' : t('frNeed_saju') }),
    row({ title: t('frSourceYear'), state: f.has.year ? 'ok' : 'miss', color: '#e3b23c', thumbs: ['report-tojeong.webp'], line: yearLine, chips: f.has.year ? frChip('report/year', t('frSee'), 'ok') : miss('start'), need: f.has.year ? '' : t('frNeed_year') }),
    row({ title: t('frSourceType'), state: f.rar ? 'ok' : f.has.type ? 'part' : 'miss', color: '#243ed3', thumbs: [frTypeImg(f.type)], line: typeLine, chips: f.rar ? frChip('rarity', t('frSee'), 'ok') : f.has.type ? miss('rarity') : miss('quiz'), need: f.has.type && !f.rar ? t('frNeed_sub') : f.has.type ? '' : t('frNeed_type') }),
    row({ title: t('frSourcePhoto'), state: f.has.photo ? (f.has.palm && f.has.face ? 'ok' : 'part') : 'miss', color: '#141953', thumbs: ['report-palm.webp', 'report-face.webp'], line: photoLine,
      chips: `${f.has.palm ? frChip('report/palm', t('palmTitle'), 'ok') : miss('report/palm', t('palmTitle'))}${f.has.face ? frChip('report/face', t('faceTitle'), 'ok') : miss('report/face', t('faceTitle'))}`, need: f.has.photo ? '' : t('frNeed_photo') }),
    row({ title: t('frSourceRecent'), state: f.has.recent ? 'ok' : 'miss', color: '#8fbe17', thumbs: ['tarot.webp'], line: recentLine, chips: f.has.recent ? frChip('tarot', t('frSee'), 'ok') : miss('tarot'), need: f.has.recent ? '' : t('frNeed_recent') }),
    (() => {
      const lv = state.love && state.love.type ? state.love : null;
      const lvTy = lv ? L.love?.types?.[lv.type] : null;
      const lvLine = lv && lvTy ? `${Number(lv.temp).toFixed(1)}°C · ${lvTy.name}` : '';
      return row({ title: '나의 연애 온도 (20문항)', state: lv ? 'ok' : 'miss', color: '#e6547a', thumbs: ['charm/crush.webp'], line: lvLine, chips: lv ? frChip('love/result', t('frSee'), 'ok') : frChip('love', '검사하러 가기', 'miss'), need: lv ? '' : '연애 성향·찰떡/상극 궁합을 리포트에 함께 엮을 수 있어요.' });
    })(),
  ].join('');
  // --- chapter 1 free sample, built from the real data on this device
  const hasSample = f.has.saju || f.has.type, sample = [];
  if (!hasSample) sample.push(t('frSampleNoData'));
  else {
    if (f.has.saju) { const top = f.saju.counts.indexOf(Math.max(...f.saju.counts)), lack = f.saju.counts.indexOf(Math.min(...f.saju.counts));
      sample.push(t('frSampleSaju', { el: L.elements[ELEMENTS[f.saju.el]], stem: L.flow.stems[f.saju.pillars.day[0]][0], top: L.elements[ELEMENTS[top]], lack: L.elements[ELEMENTS[lack]], tip: L.elementTip[ELEMENTS[lack]] })); }
    else sample.push(t('frSampleNoSaju'));
    if (f.rar) sample.push(t('frSampleType', { code: f.rar.code, combo: L.rarity.combos[f.sub][0], rank: f.rar.rank, line: L.types[f.type][1] }));
    else if (f.has.type) sample.push(t('frSampleType16', { type: f.type, name: L.types[f.type][0] }));
    else sample.push(t('frSampleNoType'));
  }
  // --- table of contents
  const done = rs.status === 'done' && rs.data, have = new Set(done ? (rs.data.report?.sections || []).map(x => x.key) : []);
  const chapters = [
    ['core', 'frCh1', 'frCh1Desc', hasSample, 'start'], ['year', 'frCh2', 'frCh2Desc', f.has.year, 'start'], ['signs', 'frCh3', 'frCh3Desc', f.has.photo, 'report/palm'], ['pattern', 'frCh4', 'frCh4Desc', f.has.recent, 'tarot'], ['plan', 'frCh5', 'frCh5Desc', true, '']];
  const measure = href => `<a class="fr-chip miss" href="#${href}"><span>${t('frGoMeasure')}</span><i class="fr-arr" aria-hidden="true">›</i></a>`;
  const toc = chapters.map(([key, title, desc, ready, href], i) => {
    const isOpen = done && have.has(key), cls = isOpen ? 'open' : !ready ? 'empty' : done ? 'plain' : 'locked';
    const tail = done ? (isOpen ? '<em class="fr-toc-state open" aria-hidden="true">✓</em>' : ready ? '<em class="fr-toc-state dot" aria-hidden="true">·</em>' : measure(href)) : ready ? `<em class="fr-toc-state lock">${frLockSvg}<span>${t('frChapterLock')}</span></em>` : measure(href);
    return `<li class="fr-toc-row ${cls}"><span class="fr-toc-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><div class="fr-toc-body"><b>${t(title)}</b><p>${t(desc)}</p></div>${tail}</li>`;
  }).join('');
  // --- call to action: unlocked account, beta purchase sheet, or a nudge to measure first
  let cta = '';
  if (ent) {
    if (done) cta = `<div class="button-row">${btn(t('frReasonTried'), 'ai-full', 'secondary-button small-button', rs.status === 'loading' ? 'disabled' : '')}</div>`;
    else cta = btn(rs.status === 'loading' ? t('frCtaWait') : `${t('frCtaAi')}`, 'ai-full', 'primary-button', rs.status === 'loading' ? 'disabled aria-busy="true"' : '');
  } else if (hasSample || f.has.photo || f.has.recent) {
    cta = !SHOW_PRICES ? '' : btn(t('frCtaBuy', { price }), 'report-buy', 'primary-button') + `<p class="fine-print">${t('frBuyBetaNote')}</p>` + (reportOrder() ? `<p class="muted fr-order-hint">✓ ${t('frOrderHint')}</p>` : '');
  } else cta = `<p class="muted fr-empty">${t('frEmpty')}</p>`;
  const err = rs.error === 'pass' ? t(SHOW_PRICES ? 'frIssueLocked' : 'frSoon') : t('frIssueFail');
  const hasCta = ent || SHOW_PRICES && (hasSample || f.has.photo || f.has.recent);
  const signArt = `sign/${String(((Number(hr.sign) || 0) % 12 + 12) % 12).padStart(2, '0')}.webp`;
  const hero = `<header class="fr-hero">
    <div class="fr-hero-copy">
      <p class="fr-hero-kicker">${t('frKicker')}</p>
      <h1 class="fr-hero-title">${t('frTitle')}</h1>
      <p class="fr-hero-lead">${t('fullLead')}</p>
      <p class="fr-hero-pill"><span class="fr-hero-badge">${ent ? t('frBadgeOwned') : t('frBadgeBeta')}</span>${SHOW_PRICES ? `<i aria-hidden="true">·</i><b class="fr-price">${price}</b>` : ''}</p>
    </div>
    <div class="fr-hero-art" aria-hidden="true">
      <figure class="fr-art fr-art-photo"><img src="${A}og/today.jpg" alt=""></figure>
      <figure class="fr-art fr-art-tarot"><img src="${A}tarot-front.webp" alt=""></figure>
      <figure class="fr-art fr-art-vibe"><img src="${A}${frTypeImg(f.type)}" alt=""></figure>
      <figure class="fr-art fr-art-charm"><img src="${A}charm/mental.webp" alt=""></figure>
      <figure class="fr-art fr-art-sign"><img src="${A}${signArt}" alt=""></figure>
    </div>
  </header>`;
  return `<div class="fr-page">
    ${hero}
    <section class="fr-block fr-sources"><h2>${t('frSourcesTitle')}</h2><p class="fr-lead">${t('frSourcesLead')}</p>${(() => {
    const lvOk = !!(state.love && state.love.type);
    const doneCnt = [f.has.saju, f.has.year, f.has.type, f.has.photo, f.has.recent, lvOk].filter(Boolean).length;
    const pct = Math.round(doneCnt / 6 * 100);
    return `<div class="fr-ready"><div class="fr-ready-head"><b>리포트 데이터 완성도</b><span><strong>${pct}%</strong> (${doneCnt} / 6)</span></div><div class="fr-ready-bar"><i style="width:${pct}%"></i></div><p class="fr-ready-note">${doneCnt === 6 ? '모든 데이터가 모였어요! 가장 깊은 종합 분석을 만들 수 있어요.' : '안 한 항목은 아래 버튼으로 채우면 리포트 정확도와 깊이가 훨씬 올라가요.'}</p></div>`;
  })()}<ul class="fr-source-list">${sources}</ul></section>
    ${done ? frResultView(rs.data) : `<section class="fr-block fr-preview"><h2>${t('frPreviewLabel')}</h2><div class="fr-sample"><span class="fr-sample-mark" aria-hidden="true">“</span>${sample.map(x => `<p>${x}</p>`).join('')}</div></section>`}
    <section class="fr-block fr-toc-block"><h2>${t('frToc')}</h2><ol class="fr-toc">${toc}</ol>${done ? '' : `<p class="muted fr-locked-note">${t(SHOW_PRICES || ent ? 'frLockedNote' : 'frSoon')}</p>`}</section>
    <div class="fr-cta${hasCta ? ' on' : ''}">${cta}${rs.status === 'loading' ? `<p class="fr-status" role="status">${t('frCtaWait')}</p>` : ''}${rs.status === 'error' ? `<p class="photo-error" role="alert">${esc(err)}</p>` : ''}${!member() && cloud.on ? `<div class="save-hint"><p>${t('frNeedLogin')}</p>${loginButton()}</div>` : ''}</div>
  </div>`;
}
/** The beta payment sheet: what the report holds, the price, the payment-opening notice and the local reservation. */
export function reportBox() {
  const price = frPrice();
  return `<h2 id="dialogTitle">${t('frSheetTitle')}</h2>
  <div class="fr-sheet">
    <p class="muted fr-sheet-lead">${t('frSheetLead')}</p>
    <div class="shop-summary"><div class="shop-summary-head"><span class="shop-badge">${t('frBadgeBeta')}</span><b>${t('frTitle')}</b><strong class="shop-price-big">${price}</strong></div><ul class="perks">${t('frSheetIncluded').map(x => `<li>${x}</li>`).join('')}</ul></div>
    <div class="shop-prep" role="note"><b>${t('frSheetPrep')}</b><p>${t('frSheetPrepDesc')}</p></div>
    <div class="button-row shop-actions">${btn(t('frSheetReserve'), 'report-reserve', 'primary-button small-button')}${btn(t('close'), 'close', 'secondary-button small-button')}</div>
  </div>`;
}

const needBirth = () => `<p>${t('sajuNeed')}</p>${btn(t('addBirth'), 'begin')}`;
const typeSelect = (name, v) => `<select name="${name}">${['', ...TYPE_IDS].map(k => `<option value="${k}" ${k === v ? 'selected' : ''}>${k ? typeFull(k) : t('unset')}</option>`).join('')}</select>`;
// ---------------------------------------------------------------- palm & face photo readings
function photoMeasureButton(id, busy) {
  return `<button type="button" class="primary-button photo-measure" data-action="photo-measure" data-kind="${id}" ${busy ? 'disabled aria-busy="true"' : ''}>${busy ? `<i class="photo-spin" aria-hidden="true"></i>${t('photoMeasuring')}` : t(id === 'palm' ? 'palmMeasure' : 'faceMeasure')}</button>`;
}
function photoErrorText(ph) {
  if (!ph?.error) return '';
  if (ph.error === 'retake') return ph.reason ? `${t('photoRetakeTitle')} ${ph.reason}` : t('photoRetakeHint');
  return t({ type: 'photoErrType', big: 'photoErrBig', decode: 'photoErrDecode', bad: 'photoErrBadImage', limit: 'aiLimit', auth: 'photoErrAuth', refusal: 'photoRetakeHint' }[ph.error] || 'aiFail');
}
const photoInput = (id, label, extra = '') => `<input type="file" id="photoInput-${id}" class="photo-input" accept="image/*" data-photo="${id}" aria-label="${label}" ${extra}>`;
function photoPicker(id, ph) {
  const busy = ph?.status === 'loading', err = photoErrorText(ph), name = id === 'palm' ? 'palm' : 'face';
  if (ph?.data) return `<section class="photo-box has-photo${busy ? ' busy' : ''}" id="photoBox" data-kind="${id}" data-status="${busy ? 'loading' : 'ready'}">
    <div class="photo-stage"><img class="photo-preview" src="${ph.data}" alt="${t('photoPreviewAlt')}"><div class="photo-meta"><b>${esc(ph.name || t('photoPick'))}</b><span>${t('photoSize', { w: ph.width, h: ph.height, kb: Math.max(1, Math.round(ph.data.length * 0.75 / 1024)) })}</span></div></div>
    ${busy ? photoMeasureButton(id, true) : member() ? photoMeasureButton(id, false) : cloud.on ? `<div class="save-hint photo-login"><p>${t('photoLoginWhy')}</p>${loginButton()}</div>` : `<p class="muted">${t('cloudOff')}</p>`}
    ${err ? `<p class="photo-error" role="alert">${esc(err)}</p>` : ''}
    ${busy ? photoInput(id, t('photoChange'), 'disabled') : `<div class="photo-change-row"><label class="secondary-button small-button" for="photoInput-${id}">${t('photoChange')}</label>${photoInput(id, t('photoChange'))}</div>`}
    <p class="fine-print">${t(name + 'PhotoKeep')}</p>
  </section>`;
  return `<section class="photo-box${busy ? ' busy' : ''}" id="photoBox" data-kind="${id}" data-status="${busy ? 'loading' : 'idle'}">
    <label class="photo-drop" for="photoInput-${id}"><span class="photo-icon" aria-hidden="true">${id === 'palm' ? '🖐' : '🙂'}</span><b>${t(name + 'UploadTitle')}</b><span>${t(name + 'UploadHint')}</span><em class="primary-button small-button">${t('photoPick')}</em></label>
    ${photoInput(id, t('photoPick'))}
    <p class="photo-drop-alt">${t('photoDropHint')}</p>
    ${err ? `<p class="photo-error" role="alert">${esc(err)}</p>` : ''}
    <p class="fine-print">${t(name + 'PhotoKeep')}</p>
  </section>`;
}
function photoResultView(id, reading, preview) {
  const summary = esc(reading.summary || '').split(/\n+/).filter(Boolean).map(x => `<p>${x}</p>`).join('');
  return `<section class="photo-result" id="photoResult" data-kind="${id}">
    <header class="photo-result-head">${preview ? `<img class="photo-thumb" src="${preview}" alt="">` : `<span class="photo-thumb photo-thumb-icon" aria-hidden="true">${id === 'palm' ? '🖐' : '🙂'}</span>`}<div><p class="result-kicker">${t('photoResultKicker')}${reading.date ? ` · ${fmtDate(reading.date, { month: 'long', day: 'numeric', weekday: 'short' })}` : ''}</p><h2>${esc(reading.title || t(id === 'palm' ? 'palmTitle' : 'faceTitle'))}</h2>${reading.keywords?.length ? `<div class="photo-keywords">${reading.keywords.map(k => `<span class="chip">${esc(k)}</span>`).join('')}</div>` : ''}</div></header>
    ${reading.sections?.length ? `<h3 class="mini">${t(id === 'palm' ? 'photoLines' : 'photoParts')}</h3><div class="photo-sections">${reading.sections.map(x => `<article class="photo-section"><b>${esc(x.label)}</b>${x.trait ? `<p class="photo-trait">${esc(x.trait)}</p>` : ''}${x.meaning ? `<p>${esc(x.meaning)}</p>` : ''}</article>`).join('')}</div>` : ''}
    <h3 class="mini">${t('photoReading')}</h3><div class="photo-summary">${summary}</div>
    ${reading.advice ? `<div class="todo photo-advice"><small>${t('photoAdvice')}</small><strong>${esc(reading.advice)}</strong></div>` : ''}
    <div class="button-row"><button type="button" class="primary-button small-button" data-action="photo-again" data-kind="${id}">${t('photoRetake')}</button></div>
    <p class="fine-print">${t('aiNote')}</p>
  </section>`;
}
function photoAtlas(id, open) {
  const picks = state[id] || {};
  return `<details class="photo-atlas"${open ? ' open' : ''}><summary>${t(id === 'palm' ? 'palmAtlas' : 'faceAtlas')}</summary><p class="muted">${t('photoAtlasLead')}</p>${L[id].map(([name, opts], i) => `<fieldset class="atlas"><legend>${name}</legend><div class="choices three">${opts.map(([o], k) => `<button type="button" data-atlas="${id}:${i}:${k}" aria-pressed="${picks[i] === k}">${o}</button>`).join('')}</div>${picks[i] !== undefined ? `<p>${opts[picks[i]][1]}</p>` : ''}</fieldset>`).join('')}</details>`;
}
function photoReport(id, s) {
  const saved = state[id]?.reading, ph = s.photo || null, reading = ph?.reading || saved, show = ph ? ph.status === 'done' && !!reading : !!reading;
  return `${show ? photoResultView(id, reading, ph?.preview || '') : photoPicker(id, ph)}${photoAtlas(id, s.atlasOpen)}`;
}
export function report(id, s) {
  const p = state.profile; let body = '';
  if (id === 'saju') { if (!p.birth) body = needBirth(); else { const x = pillars(p.birth, p.time, p.zone), el = stemElement(x.day[0]), counts = elementCounts(x), sum = counts.reduce((a, b) => a + b, 0), top = counts.indexOf(Math.max(...counts)), lack = counts.indexOf(Math.min(...counts));
    body = `<section class="saju-hero" style="--el:${ELEMENT_COLOR[ELEMENTS[el]]}">
      <div class="el-frame saju-art">${elementImg(el)}</div>
      <div class="saju-hero-copy"><small>${t('dayMaster')}</small><div class="saju-hero-name"><b>${STEMS[x.day[0]]}</b><span>${L.elements[ELEMENTS[el]]}</span></div><strong>${L.flow.stems[x.day[0]][0]}</strong><p>${L.flow.stems[x.day[0]][1]}</p></div>
    </section>
    <div class="pillars">${['hour', 'day', 'month', 'year'].map((k, i) => `<div class="${k === 'day' ? 'me' : ''}" ${k === 'day' ? `style="--el:${ELEMENT_COLOR[ELEMENTS[el]]}"` : ''}><small>${t('pillarNames')[i]}</small>${x[k] ? `<b>${STEMS[x[k][0]]}</b><b>${BRANCHES[x[k][1]]}</b>` : `<b class="q">?</b><span>${t('unknownTime')}</span>`}</div>`).join('')}</div>
    <h3 class="mini">${t('myElements')}</h3>
    <div class="el-board">${ELEMENTS.map((k, i) => { const pc = Math.round(counts[i] / sum * 100); return `<div class="el-tile${i === el ? ' me' : ''}${counts[i] ? '' : ' zero'}" style="--el:${ELEMENT_COLOR[k]}"><span class="el-thumb">${elementImg(i, true)}</span><b>${L.elements[k]}</b><em>${counts[i]}</em><div class="el-meter"><i style="width:${Math.max(4, pc)}%"></i></div><small>${pc}%</small>${i === el ? `<i class="el-me">${t('me')}</i>` : ''}</div>`; }).join('')}</div>
    <p class="el-summary">${t('natalTop', { x: L.elements[ELEMENTS[top]] })} ${t('natalLack', { x: L.elements[ELEMENTS[lack]] })} <b>${L.elementTip[ELEMENTS[lack]]}</b></p>
    <p class="fine-print">${t('sajuBasis')}</p>`; } }
  if (id === 'job') body = workReport();
  if (id === 'year') { const now = +today().slice(0, 4), y = s.year || now; body = !p.birth ? needBirth() : `<label class="field">${t('year')}<select id="yearSelect">${[now - 1, now, now + 1].map(v => `<option ${v === y ? 'selected' : ''}>${v}</option>`).join('')}</select></label><div class="months">${yearFlow(p, y).map(m => yearMonthCard(p, y, m, now, +today().slice(5, 7))).join('')}</div><p class="fine-print">${t('sajuBasis')}</p>`; }
  if (id === 'compat') body = `<form id="compatForm"><div class="form-grid"><label>${t('me')}${typeSelect('mine', p.type)}</label><label>${t('theirType')}${typeSelect('other', s.other || '')}</label><label>${t('theirBirth')}<input type="date" name="birth" min="1900-01-01" max="${today()}" value="${esc(s.birth || '')}"></label></div><button class="primary-button">${t('seeResult')} ${arrow}</button></form><p class="fine-print">${t('compatNote')}</p><div id="compatResult">${s.html || ''}</div>`;
  if (id === 'palm' || id === 'face') body = photoReport(id, s);
  if (id === 'full') body = fullReportBody();
  if (id === 'dream') { const hit = s.hits || []; body = `<form id="dreamForm"><label class="field">${t('dreamLead')}<textarea name="text" maxlength="400" placeholder="${t('dreamPh')}">${esc(s.text || '')}</textarea></label><button class="primary-button">${t('seeResult')} ${arrow}</button></form><p class="fine-print">${t('dreamKeep')}</p><h3 class="mini">${t('dreamPick')}</h3><div class="tags">${L.dreams.map(([n], i) => `<button type="button" data-dream="${i}" aria-pressed="${hit.includes(i)}">${n}</button>`).join('')}</div>${hit.map(i => `<div class="dream-hit"><b>${L.dreams[i][0]}</b><p>${L.dreams[i][2]}</p></div>`).join('')}${s.none ? `<p>${t('dreamNone')}</p>` : ''}${s.text ? `<p class="saved-line">✓ ${t('dreamSaved')} <a class="text-link" href="#mypage">${t('toArchive')} ›</a></p>` : ''}`; }
  const ai = s.ai !== false && member() && window.aiReady && (id === 'dream' ? s.text : id === 'saju' && p.birth);
  if (id === 'full') return `<article class="report-page report-page--full"><nav class="breadcrumb"><a href="#me">${t('navMe')}</a><span>›</span><span>${t(REPORTS[id])}</span></nav>${body}<p class="fine-print">${t('funNote')}</p></article>`;
  return `<article class="report-page"><nav class="breadcrumb"><a href="#me">${t('navMe')}</a><span>›</span><span>${t(REPORTS[id])}</span></nav><h1 class="subpage-title">${t(REPORTS[id])}</h1><p class="subpage-lead">${id === 'dream' ? '' : t(id + 'Lead')}</p><div class="report-content">${body}${ai ? `<div class="ai-box">${s.aiText ? `<p class="ai-text">${esc(s.aiText).replace(/\n+/g, '<br>')}</p><p class="fine-print">${t('aiNote')}</p>` : btn(`✦ ${t('aiRead')}`, 'ai', 'primary-button', `data-kind="${id}"`)}</div>` : ''}</div>${id === 'dream' ? charmFunnelForDream() + dreamArchiveHtml() : ''}<p class="fine-print">${t('funNote')}</p></article>`;
}

// ---------------------------------------------------------------- dialogs
export function profileForm() { const p = state.profile; let zones = []; try { zones = Intl.supportedValuesOf('timeZone'); } catch {} if (!zones.includes(p.zone)) zones = [p.zone, ...zones];
  return `<h2 id="dialogTitle">${t('profileTitle')}</h2><form id="profileForm"><div class="form-grid"><label>${t('nickname')}<input name="name" maxlength="20" value="${esc(p.name)}" autocomplete="nickname"></label><label>${t('baseType')}${typeSelect('type', p.type)}</label><label>${t('birth')}<input type="date" name="birth" min="1900-01-01" max="${today()}" value="${esc(p.birth)}"></label><label>${t('birthTime')}<input type="time" name="time" value="${esc(p.time)}"></label><label class="wide">${t('birthZone')}<select name="zone">${zones.map(z => `<option ${z === p.zone ? 'selected' : ''}>${z}</option>`).join('')}</select></label><label class="wide">${t('jobWork')}<select name="job"><option value="">${t('unset')}</option>${Object.keys(JOBS).map(k => `<option value="${k}" ${k === p.job ? 'selected' : ''}>${L.flow.jobs[k][0]}</option>`).join('')}</select></label></div><p class="fine-print">${t('knowBirth')}</p><button class="primary-button" type="submit">${t('save')} ${arrow}</button></form>`; }
export const menu = () => `<h2 id="dialogTitle">${t('menu')}</h2><div class="menu-grid"><a class="menu-love" href="#love"><span class="menu-love-emoji" aria-hidden="true">💘</span><b>${t('loveTitle')}</b><em>${t('loveMenuTag')}</em></a>${[['home', t('navHome')], ['start', t('flTitle')], ...RITUALS.map(k => [k, t(k + 'Short')]), ['charm', t('cmTitle')], ...(SHOW_PRICES ? [['shop', t('shNav')]] : []), ['table', t('tbTitle')], ['me', t('navMe')], ['rarity', t('rarityTitle')], ['friends', t('navFriends')], ['records', t('navRecords')], ['recap', t('rcTitle')], ['mypage', t('myPage')], ['sky', t('skyTitle')], ...Object.entries(REPORTS).map(([k, v]) => [`report/${k}`, t(v)])].map(([h, n]) => `<a href="#${h}">${n}</a>`).join('')}</div>`;
export const privacy = () => `<h2 id="dialogTitle">${t('privacy')}</h2>${[...L.privacy, t('skyPrivacy'), t('flPrivacy'), t('tbPrivacy')].map(x => `<p>${x}</p>`).join('')}`;
export const madeBox = (title, url, film, canShare) => `<h2 id="dialogTitle">${title}</h2>${film ? `<video class="made" src="${url}" controls autoplay loop muted playsinline></video>` : `<img class="made" src="${url}" alt="${title}">`}<div class="button-row made-actions">${btn(t('save'), 'save-made')}${canShare ? btn(t('shareFriend'), 'share-made', 'secondary-button') : ''}</div><p class="made-note" id="madeNote" role="status"></p>`;
export const confirmBox = (text, yes, action, danger) => `<h2 id="dialogTitle">${t('confirm')}</h2><p>${text}</p><div class="button-row">${btn(t('cancel'), 'close', 'secondary-button')}${btn(yes, action, `primary-button ${danger ? 'danger-button' : ''}`)}</div>`;

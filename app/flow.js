// The opening game: five pieces (account, birthday, time, work, area), each opening a reading at once. Also the cards it leaves behind,
// today's element guide, luck at work, and matching with the person next to you.
import { t, L, lang, typeName } from './i18n.js';
import { state, today, reading, isDone, setProfile, DATE } from './store.js';
import { ELEMENTS, ELEMENT_COLOR, STEMS, BRANCHES, TYPES, pillars, stemElement, elementCounts, sunSign, animalOf, relation, letters } from './engine.js';
import { luckImg, elementImg, esc } from './views.js';
import { JOBS, ANIMAL, STARS, nobles, workStars, workOf, workWeek, feeder, fed, ELEMENT_DIR, ELEMENT_TIME } from './work.js';
import { mySky, placeFields, nearest, whereText } from './sky.js';
import { member } from './cloud.js';

const arrow = '<span aria-hidden="true">→</span>', calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, pad = n => String(n).padStart(2, '0');
const color = e => ELEMENT_COLOR[ELEMENTS[e]], elName = e => L.elements[ELEMENTS[e]];
export const natal = () => { const p = state.profile; return p.birth ? pillars(p.birth, p.time, p.zone) : null; };
export const todayEl = () => isDone('draw') ? reading().top : -1;
export const orb = (e, cls = '') => `<img class="el-orb-img ${cls}" src="daily-play/assets/element/${ELEMENTS[e]}.webp" alt="${L.elements?.[ELEMENTS[e]] || ELEMENTS[e]}" loading="lazy">`;
const hours = h => lang === 'en' ? `${h}:00–${h + 2}:00` : `${h}~${h + 2}`;

// ---------------------------------------------------------------- the five pieces
const PIECES = [0, 1, 2, 3, 4]; // each piece lights one element
let st = null;
const have = () => { const p = state.profile; return [member(), !!p.birth, !!p.time || !!p.noTime, !!JOBS[p.job], !!mySky().p]; };
export const missing = () => have().filter(x => !x).length;
/** Start from the first piece that is not there yet; with everything in place, show the cards. */
export function resetFlow(again) { const i = have().findIndex(x => !x); st = { step: again ? 1 : i < 0 ? 5 : i, open: false }; }

const stars = Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 61.8) % 100}" cy="${(i * 38.2 + i * i * 1.7) % 70}" r="${i % 5 ? .28 : .5}" style="animation-delay:${i % 7 * .4}s"/>`).join('');
const figure = (sign, drawn) => { const s = STARS[sign]; return `<g class="figure ${drawn ? 'drawn' : ''}">${s.lines.map((l, k) => `<polyline pathLength="1" points="${l.map(i => s.pts[i].join()).join(' ')}" style="animation-delay:${k * .35}s"/>`).join('')}${s.pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.7}"/>`).join('')}</g>`; };
const sky = (sign, drawn) => `<svg class="birth-sky" viewBox="-6 -6 112 82" role="img" aria-label="${L.signs[sign]}"><g class="dust">${stars}</g>${figure(sign, drawn)}</svg>`;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const wheel = (key, list, now, label) => `<div class="wheel-box"><div class="wheel" data-wheel="${key}" tabindex="0" role="spinbutton" aria-label="${label}" aria-valuenow="${now}" aria-valuemin="${list[0]}" aria-valuemax="${list.at(-1)}">${list.map(n => `<span data-v="${n}">${n}</span>`).join('')}</div><small>${label}</small></div>`;
const fbtn = (text, act, cls = 'primary-button') => `<button type="button" class="${cls}" data-fl="${act}">${text}</button>`;
const skip = () => fbtn(t('flLater'), 'skip', 'text-link');
const nextRow = extra => `<div class="button-row flow-next">${fbtn(`${t('flNext')} ${arrow}`, 'next')}${extra || ''}</div>`;
const got = () => `<p class="flow-got"><span>✦</span> ${t('flGot')}</p>`;

function birthStep() {
  const [y, m, d] = st.date ||= (state.profile.birth || '2000-01-01').split('-').map(Number), sign = sunSign(`${y}-${pad(m)}-${pad(d)}`, '', state.profile.zone);
  if (st.open) { const a = animalOf(state.profile.birth); return `<div class="flow-sky open">${sky(sign, true)}</div>${got()}<div class="flow-reveal two pics"><div>${luckImg('sign', sign)}<strong>${L.signs[sign]}</strong><p>${L.flow.signs[sign]}</p></div><div>${luckImg('animal', a)}<strong>${L.animals[a]}</strong><p>${L.links[reading().link] || ''}</p></div></div>${nextRow()}`; }
  const order = { y: wheel('y', range(1920, +today().slice(0, 4)), y, t('flYear')), m: wheel('m', range(1, 12), m, t('flMonth')), d: wheel('d', range(1, 31), d, t('flDay')) };
  return `<h2>${t('flBirthQ')}</h2><p class="muted">${t('flBirthTip')}</p><div class="flow-sky">${sky(sign)}<b class="sky-name" aria-live="polite">${L.signs[sign]}</b></div><div class="wheels">${(lang === 'en' ? ['m', 'd', 'y'] : ['y', 'm', 'd']).map(k => order[k]).join('')}<i class="wheel-line" aria-hidden="true"></i></div>
    <div class="button-row flow-next">${fbtn(`${t('flBirthGo')} ${arrow}`, 'birth')}${skip()}</div><details class="flow-type"><summary>${t('flType')}</summary><input type="date" aria-label="${t('birth')}" data-date min="1920-01-01" max="${today()}" value="${y}-${pad(m)}-${pad(d)}"></details>`;
}
const P = (r, deg) => [100 + r * Math.sin(deg * Math.PI / 180), 100 - r * Math.cos(deg * Math.PI / 180)].map(x => x.toFixed(1)).join(' ');
const span = b => b === 0 ? '23–01' : `${pad(b * 2 - 1)}–${pad(b * 2 + 1)}`;
const branchOf = time => { const [h, m] = time.split(':').map(Number); return Math.floor(((h * 60 + m + 60) % 1440) / 120); };
function timeStep() {
  if (st.open) return timeOpen();
  const now = st.time ? branchOf(st.time) : -1, sector = b => { const a = b * 30 - 15, z = a + 30; return `<g class="hour ${b === now ? 'on' : ''}" data-hour="${b}" tabindex="0" role="button" aria-pressed="${b === now}" aria-label="${L.animals[b]} ${span(b)}"><path d="M${P(96, a)}A96 96 0 0 1 ${P(96, z)}L${P(46, z)}A46 46 0 0 0 ${P(46, a)}Z"/><text x="${P(71, b * 30).split(' ')[0]}" y="${+P(71, b * 30).split(' ')[1] + 7}">${ANIMAL[b]}</text></g>`; };
  const dark = now < 0 ? .5 : (1 + Math.cos(now * 30 * Math.PI / 180)) / 2;
  return `<h2>${t('flTimeQ')}</h2><p class="muted">${t('flTimeTip')}</p><div class="flow-clock" style="--night:${dark.toFixed(2)}"><svg viewBox="0 0 200 200">${range(0, 11).map(sector).join('')}</svg><div class="clock-mid"><i style="transform:rotate(${Math.max(0, now) * 30}deg)"><span>${dark > .5 ? '🌙' : '☀️'}</span></i><b>${now < 0 ? '?' : span(now)}</b><small>${now < 0 ? '' : `${BRANCHES[now]} · ${L.animals[now]}`}</small></div></div>
    <div class="button-row flow-next">${fbtn(`${t('flTimeGo')} ${arrow}`, 'time', `primary-button ${now < 0 ? 'is-off' : ''}`)}${fbtn(t('flTimeSkip'), 'notime', 'text-link')}</div><details class="flow-type"><summary>${t('flTimeExact')}</summary><input type="time" aria-label="${t('birthTime')}" data-time value="${st.time || ''}"></details>`;
}
export const stemBox = p => { const s = p.day[0]; return `<strong>${orb(stemElement(s))} ${t('flYouAre', { x: L.flow.stems[s][0] })}</strong><p>${L.flow.stems[s][1]}</p>`; };
function timeOpen() {
  const p = natal(); if (!p) return `${got()}<p>${t('sajuNeed')}</p>${nextRow()}`; const counts = elementCounts(p), reel = n => range(0, 7).map(i => `<span>${(i % 2 ? BRANCHES : STEMS)[(i * 3 + n) % 10]}</span>`).join('');
  return `<div class="flow-pillars">${['year', 'month', 'day', 'hour'].map((k, i) => `<div class="${k === 'day' ? 'me' : ''}" style="--i:${i}"><small>${t('pillarNames')[3 - i]}</small>${p[k] ? [0, 1].map(j => `<div class="slot-reel" style="--j:${j}"><div>${reel(i * 2 + j)}<b>${(j ? BRANCHES : STEMS)[p[k][j]]}</b></div></div>`).join('') : '<em>?</em>'}</div>`).join('')}</div>${got()}
    <div class="flow-reveal"><div>${stemBox(p)}<p class="el-count">${counts.map((n, e) => `<span class="${n ? '' : 'none'}">${orb(e, 'tiny')} ${n}</span>`).join('')}</p></div></div>${nextRow()}`;
}
export const pairLine = (a, b, rel) => { const flow = { 1: '→', 4: '←', 0: '＝', 2: '⇢', 3: '⇠' }[rel]; return `<p class="el-pair">${orb(a)}<span aria-hidden="true">${flow}</span>${orb(b)}</p>`; };
function jobStep() {
  if (!st.open) return `<h2>${t('flJobQ')}</h2><p class="muted">${t('flJobTip')}</p><div class="job-grid">${Object.entries(JOBS).map(([id, [e, pic]], i) => `<button type="button" data-fl="job:${id}" style="--c:${color(e)};--i:${i}" aria-pressed="${state.profile.job === id}"><i aria-hidden="true">${pic}</i>${L.flow.jobs[id][0]}</button>`).join('')}</div><div class="button-row flow-next">${skip()}</div>`;
  const id = state.profile.job, [e, pic] = JOBS[id], p = natal(), me = p && stemElement(p.day[0]);
  return `<div class="job-open" style="--c:${color(e)}"><i aria-hidden="true">${pic}</i><b>${L.flow.jobs[id][0]}</b></div>${got()}<div class="flow-reveal"><div>${p ? `${pairLine(me, e, relation(me, e))}<p><b>${L.flow.fit[relation(me, e)]}</b></p><p class="muted">${t('jobTry')}: ${L.flow.jobs[id][1][workOf(me, today())]}</p>` : `<p>${t('sajuNeed')}</p>`}</div></div>${nextRow()}`;
}
const gate = signIn => `<h2>${t('flGate')}</h2><p class="muted">${t('flGateNote')}</p><div class="ghost-cards" aria-hidden="true">${['✦', '🐲', '🌿', '💼', '◎'].map((x, i) => `<i style="--i:${i};--c:${color(i)}">${x}</i>`).join('')}</div><div class="flow-sign">${signIn}${fbtn(t('flGuest'), 'guest', 'text-link')}</div>`;
const finished = () => { const n = 5 - missing(); return `<h2>${n === 5 ? t('flDone') : t('flDoneSome', { n })}</h2><p class="muted">${t('flDoneLead')}</p>${myCards(true)}<div class="button-row flow-next"><a class="primary-button" href="#${isDone('draw') ? 'home' : 'draw'}">${isDone('draw') ? t('guTitle') : t('flDraw')} ${arrow}</a>${fbtn(t('flAgain'), 'again', 'text-link')}</div>`; };

function burst(root, e) {
  if (calm()) return; const box = root.querySelector('.flow-body'), at = root.querySelector('.flow-reveal,.luck-cards'); if (!at) return; const y = at.offsetTop;
  for (let i = 0; i < 26; i++) { const s = document.createElement('span'), a = Math.random() * 6.28, far = 90 + Math.random() * 190; s.className = 'bit'; s.style.cssText = `top:${y}px;background:${i % 3 ? color(e) : '#c8ff2e'}`; box.append(s); s.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px,${Math.sin(a) * far * .7 - 50}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * far * 1.15}px,${Math.sin(a) * far * .7 + 60}px) rotate(700deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 700, easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => s.remove(); }
  navigator.vibrate?.(18);
}

/** Runs the game inside root. signIn is the Google button. */
export function startFlow(root, { signIn, onStep }) {
  if (!st) resetFlow(); let alive = true, timer = 0; const lit = new Set();
  function draw(pop) {
    const ok = have(); if (st.step === 0 && ok[0]) st.step = have().findIndex((x, i) => i && !x) + 0 || 5; if (st.step < 0) st.step = 5;
    const body = [() => gate(signIn()), birthStep, timeStep, jobStep, () => `<h2>${t('flPlaceQ')}</h2><p class="muted">${t('flPlaceTip')}</p><form id="placeForm" class="flow-place">${placeFields()}<div class="button-row flow-next"><button class="primary-button">${t('save')} ${arrow}</button>${skip()}</div></form>`, finished][st.step]();
    root.innerHTML = `<section class="flow" data-step="${st.step}"><header><h1>${t('flTitle')}</h1><ol>${PIECES.map(i => `<li class="${ok[i] ? 'on' : ''} ${i === st.step ? 'now' : ''} ${ok[i] && pop && !lit.has(i) && i === st.step ? 'pop' : ''}" style="--c:${color(i)}" ${i === st.step ? 'aria-current="step"' : ''}><i>${ok[i] ? '✓' : i + 1}</i><span>${t('flNames')[i]}</span></li>`).join('')}</ol></header><div class="flow-body">${body}</div></section>`;
    ok.forEach((x, i) => x && lit.add(i)); wheels();
    if (!calm()) [...root.querySelectorAll('.flow-body>*')].forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: (st.open ? 250 : 0) + i * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    if (pop) { const e = st.step === 1 ? 1 : st.step === 2 ? (natal() ? stemElement(natal().day[0]) : 2) : st.step === 3 ? JOBS[state.profile.job]?.[0] ?? 3 : 4, wait = st.step === 2 ? 1500 : 500; timer = setTimeout(() => alive && burst(root, e), calm() ? 0 : wait); }
    onStep?.(); scrollTo({ top: 0, behavior: 'instant' });
  }
  function opened() { st.open = true; draw(true); }
  function next() { st.open = false; st.step = Math.min(5, st.step + 1); draw(st.step === 5); }

  // ---- number wheels
  const H = 44, days = () => new Date(Date.UTC(st.date[0], st.date[1], 0)).getUTCDate();
  function wheels() {
    root.querySelectorAll('.wheel').forEach(w => {
      const key = { y: 0, m: 1, d: 2 }[w.dataset.wheel], first = +w.firstElementChild.dataset.v; let shown = null, drag = null;
      const paint = () => { const v = Math.max(first, Math.min(+w.lastElementChild.dataset.v, first + Math.round(w.scrollTop / H))); if (v === shown) return; w.querySelector('.on')?.classList.remove('on'); w.children[v - first].classList.add('on'); w.setAttribute('aria-valuenow', v); const was = shown; shown = v; if (was === null) return; st.date[key] = v; navigator.vibrate?.(4); preview(); };
      w.scrollTop = (st.date[key] - first) * H; paint(); w.addEventListener('scroll', paint, { passive: true });
      const roll = n => w.scrollTo({ top: (shown - first + n) * H, behavior: 'smooth' });
      w.addEventListener('keydown', e => { const n = { ArrowUp: -1, ArrowDown: 1, PageUp: -10, PageDown: 10 }[e.key]; if (n) { e.preventDefault(); w.scrollTo({ top: (shown - first + n) * H }); } });
      w.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { drag = { y: e.clientY, top: w.scrollTop, far: 0 }; w.setPointerCapture(e.pointerId); } });
      w.addEventListener('pointermove', e => { if (!drag) return; const d = drag.y - e.clientY; drag.far = Math.max(drag.far, Math.abs(d)); if (drag.far > 4) { w.style.scrollSnapType = 'none'; w.scrollTop = drag.top + d; } });
      const end = e => { if (!drag) return; const tap = drag.far <= 4; drag = null; w.style.scrollSnapType = ''; if (tap) { const r = w.getBoundingClientRect(); roll(Math.round((e.clientY - r.top - r.height / 2) / H)); } else roll(0); };
      w.addEventListener('pointerup', end); w.addEventListener('pointercancel', end);
    });
  }
  function preview() {
    const max = days(), [y, m, d] = st.date; root.querySelectorAll('[data-wheel=d] span').forEach(x => x.classList.toggle('off', +x.dataset.v > max));
    const iso = `${y}-${pad(m)}-${pad(Math.min(d, max))}`, sign = sunSign(iso, '', state.profile.zone), name = root.querySelector('.sky-name'), input = root.querySelector('[data-date]'); if (input && document.activeElement !== input) input.value = iso;
    if (name && name.textContent !== L.signs[sign]) { name.textContent = L.signs[sign]; const old = root.querySelector('.birth-sky .figure'); old.outerHTML = figure(sign); if (!calm()) root.querySelector('.birth-sky .figure').animate([{ opacity: 0, transform: 'rotate(-8deg) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
  }

  // ---- what the buttons do
  const acts = {
    guest: () => { st.step = Math.max(1, have().findIndex((x, i) => i && !x)); if (have().slice(1).every(Boolean)) st.step = 5; draw(); }, next, skip: next, again: () => { st = { step: 1, open: false }; draw(); },
    birth: () => { const [y, m, d] = st.date, iso = `${y}-${pad(m)}-${pad(Math.min(d, days()))}`; if (iso > today()) { onStep?.('badDate'); return; } st.date = iso.split('-').map(Number); if (state.profile.birth !== iso) setProfile({ birth: iso }); opened(); },
    time: () => { if (!st.time) return root.querySelector('.flow-clock').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 260 }); setProfile({ time: st.time, noTime: false }); opened(); },
    notime: () => { setProfile({ time: '', noTime: true }); opened(); },
  };
  function click(e) {
    const h = e.target.closest('[data-hour]'); if (h) return hour(+h.dataset.hour); const b = e.target.closest('[data-fl]'); if (!b) return; const [a, v] = b.dataset.fl.split(':');
    if (a !== 'job') return acts[a]?.(); setProfile({ job: v }); if (calm()) return opened(); root.querySelectorAll('.job-grid button').forEach(x => x.disabled = true);
    b.animate([{ transform: 'none' }, { transform: 'rotateY(180deg) scale(1.12)', background: color(JOBS[v][0]) }, { transform: 'rotateY(360deg) scale(1.2)', background: color(JOBS[v][0]) }], { duration: 560, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => alive && opened();
  }
  function hour(b) { st.time = `${pad(b * 2)}:00`; navigator.vibrate?.(6); const y = scrollY; draw(); root.querySelectorAll('.flow-body>*').forEach(x => x.getAnimations().forEach(a => a.finish())); root.querySelector(`[data-hour="${b}"]`).focus({ preventScroll: true }); scrollTo({ top: y, behavior: 'instant' }); }
  const key = e => { const h = e.target.closest?.('[data-hour]'); if (h && ['Enter', ' '].includes(e.key)) { e.preventDefault(); hour(+h.dataset.hour); } };
  function change(e) {
    if (e.target.dataset.date !== undefined) { const v = e.target.value; if (!DATE.test(v) || v > today() || v < '1920-01-01') return; st.date = v.split('-').map(Number); root.querySelectorAll('.wheel').forEach(w => { w.scrollTop = (st.date[{ y: 0, m: 1, d: 2 }[w.dataset.wheel]] - +w.firstElementChild.dataset.v) * H; }); }
    if (e.target.dataset.time !== undefined && e.target.value) { const v = e.target.value; hour(branchOf(v)); st.time = v; const i = root.querySelector('[data-time]'); i.value = v; i.parentNode.open = true; }
  }
  if (!st.time && state.profile.time) st.time = state.profile.time;
  root.addEventListener('click', click); root.addEventListener('keydown', key); root.addEventListener('change', change); draw();
  return { placed: next, refresh: () => { if (st.step === 0 && member()) draw(); }, dispose: () => { alive = false; clearTimeout(timer); root.removeEventListener('click', click); root.removeEventListener('keydown', key); root.removeEventListener('change', change); } };
}

// ---------------------------------------------------------------- cards that stay on my page
export function myCards(deal) {
  const p = state.profile, x = natal(), sign = p.birth ? sunSign(p.birth, p.time, p.zone) : -1, animal = animalOf(p.birth), job = JOBS[p.job], me = x && stemElement(x.day[0]);
  const card = (i, ok, kind, pic, title, line, href, c) => ok ? `<a class="luck-card ${deal ? 'deal' : ''}" style="--c:${c};--i:${i}" href="#${href}"><small>${kind}</small>${pic}<b>${title}</b><p>${line}</p></a>` : `<a class="luck-card empty ${deal ? 'deal' : ''}" style="--i:${i}" href="#start"><small>${kind}</small><i class="pic">?</i><b>${t('flCta')} ›</b></a>`;
  return `<div class="luck-cards">${card(0, sign >= 0, t('sign'), luckImg('sign', Math.max(0, sign)), L.signs[sign], L.flow.signs[sign], 'frequency', '#141953')}${card(1, animal >= 0, t('animal'), luckImg('animal', Math.max(0, animal)), L.animals[animal], x ? `${pillarsText(x)}` : '', 'report/year', '#f7d774')}${card(2, !!x, t('sajuTitle'), x ? `<i class="pic stem">${STEMS[x.day[0]]}</i>` : '', x ? L.flow.stems[x.day[0]][0] : '', x ? L.flow.stems[x.day[0]][1] : '', 'report/saju', x ? color(me) : '')}${card(3, !!job && !!x, t('jobCard'), `<i class="pic">${job?.[1]}</i>`, job ? L.flow.jobs[p.job][0] : '', job && x ? L.flow.fit[relation(me, job[0])] : '', 'report/job', '#cdbfe8')}</div>`;
}
const pillarsText = x => ['year', 'month', 'day', 'hour'].filter(k => x[k]).map(k => STEMS[x[k][0]] + BRANCHES[x[k][1]]).join(' ');
export const startBanner = () => { const n = missing() - (member() ? 0 : 1); return state.profile.birth && state.profile.job ? '' : `<a class="card flow-banner" href="#start"><span class="mini-orbs" aria-hidden="true">${have().map((x, i) => `<i class="${x ? 'on' : ''}" style="--c:${color(i)}"></i>`).join('')}</span><span><b>${t('flTitle')}</b>${state.profile.birth ? t('flResume', { n }) : t('flBanner')}</span><strong>${t('flCta')} ${arrow}</strong></a>`; };

// ---------------------------------------------------------------- luck at work
export function workReport() {
  const p = state.profile, x = natal(), job = JOBS[p.job]; if (!x || !job) return `<p>${t('jobNeed')}</p><a class="primary-button" href="#start">${t('flCta')} ${arrow}</a>`;
  const me = stemElement(x.day[0]), now = workOf(me, today()), w = L.flow.works, mine = L.flow.jobs[p.job], n = nobles(x.day[0]), held = workStars(x), stars = reading().stars.work, weekday = d => t('weekday')[new Date(d + 'T12:00:00Z').getUTCDay()];
  const rel = relation(me, job[0]), link = { 1: '→', 4: '←', 0: '＝', 2: '⇢', 3: '⇠' }[rel], dir = ELEMENT_DIR[me], swatch = ['#4fae5b', '#f45f53', '#f2c94c', '#ffffff', '#1f2f8f'][me];
  return `<section class="work-today" style="--c:${color((me + now) % 5)}">
      <div class="work-hero"><div class="el-frame work-hero-art" style="--el:${color(me)}">${elementImg(me)}</div><div class="work-hero-copy"><small>${t('jobToday')} · ${job[1]} ${mine[0]}</small><h2>${w[now][0]}</h2><p class="work-stars" role="img" aria-label="${stars} / 5">${'★'.repeat(stars)}<span>${'★'.repeat(5 - stars)}</span></p><p>${w[now][1]}</p></div></div>
      <p class="work-try"><span>${t('jobTry')}</span><b>${mine[1][now]}</b></p></section>
    <h3 class="mini">${t('jobCard')}</h3>
    <section class="job-pair card" style="--me:${color(me)};--job:${color(job[0])}">
      <div class="job-pair-art"><div class="job-side"><span class="el-frame sm" style="--el:${color(me)}">${elementImg(me, true)}</span><b>${elName(me)}</b><small>${L.flow.roles[me]}</small></div><span class="job-link" aria-hidden="true">${link}</span><div class="job-side"><span class="el-frame sm" style="--el:${color(job[0])}">${elementImg(job[0], true)}</span><b>${elName(job[0])}</b><small>${mine[0]}</small></div></div>
      <p class="job-fit">${L.flow.fit[rel]}</p>
    </section>
    <h3 class="mini">${t('jobEnvTitle')}</h3>
    <section class="job-env-card card" style="--el:${color(me)}">
      <div class="job-env-head"><span class="el-frame sm" style="--el:${color(me)}">${elementImg(me, true)}</span><p class="job-strength"><small>${t('jobStrength')}</small><b>${L.flow.stems[x.day[0]][0]}</b><span>${L.flow.stems[x.day[0]][1]}</span></p></div>
      <div class="job-env-grid"><div><small>${t('guColor')}</small><i class="swatch-big" style="--c:${swatch}" aria-hidden="true"></i><b>${L.flow.colors[me]}</b></div><div><small>${t('guDir')}</small><b>${dir < 0 ? L.flow.center : L.sky.dirs[dir]}</b></div><div><small>${t('guTime')}</small><b>${ELEMENT_TIME[me]}</b></div><div><small>${t('jobRole')}</small><b>${L.flow.roles[me]}</b></div></div>
    </section>
    <h3 class="mini">${t('jobNoble')}</h3><p><span class="noble">${n.animals.map(a => luckImg('animal', a)).join('')}</span> ${t('jobNobleLine', { a: n.animals.map(a => L.animals[a]).join(', '), h: hours(n.hour) })}</p>
    <h3 class="mini">${t('jobWeek')}</h3><div class="work-week">${workWeek(me, today()).map((d, i) => `<div class="${i ? '' : 'now'}" style="--c:${color((me + d.rel) % 5)}"><small>${weekday(d.date)}</small><i></i><b>${w[d.rel][0]}</b><span>${mine[1][d.rel]}</span></div>`).join('')}</div>
    <h3 class="mini">${t('jobStars')}</h3>${held.length ? `<dl class="notes">${held.map(k => `<dt>${L.flow.stars[k][0]}</dt><dd>${L.flow.stars[k][1]}</dd>`).join('')}</dl>` : `<p>${t('jobStarsNone')}</p>`}<p class="fine-print">${t('jobBasis')}</p>`;
}

// ---------------------------------------------------------------- today's element
const elArt = (i, cls = '') => `<img class="el-spirit ${cls}" src="daily-play/assets/element/${ELEMENTS[i]}.webp" alt="${esc(elName(i))}" loading="lazy">`;
const gSvg = (path) => `<svg class="gu-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
export function guideCard() {
  const e = todayEl(); if (e < 0) return `<section class="card guide guide-v2 wait"><h2>${t('guTitle')}</h2><div class="el-spirit-row" aria-hidden="true">${PIECES.map(i => elArt(i, 'sm')).join('')}</div><p>${t('guWait')}</p><a class="primary-button small-button" href="#draw">${t('drawBtn')} ${arrow}</a></section>`;
  const up = feeder(e), down = fed(e), dir = ELEMENT_DIR[up], near = nearest(up), where = dir < 0 ? L.flow.center : L.sky.dirs[dir];
  const swCol = ['#4fae5b', '#f45f53', '#e5b832', '#c8ccd4', '#243ed3'][up];
  const deg = Math.max(0, dir) * 45;
  return `<section class="card guide guide-v2" style="--c:${color(e)}"><header class="gu-head">${elArt(e, 'lg')}<div><small>${t('guTitle')}</small><h2>${t('guMine', { x: elName(e) })}</h2></div></header>
    <div class="guide-grid gu-grid-v2"><div class="wide gu-flow-card"><small>${t('guPeople')}</small><p class="el-pair">${elArt(up, 'sm')}<span class="gu-arr" aria-hidden="true">→</span>${elArt(e, 'sm')}<span class="gu-arr" aria-hidden="true">→</span>${elArt(down, 'sm')}</p><p class="gu-flow-line">${t('guPeopleLine', { a: elName(up), b: elName(down) })}</p></div>
      <div class="gu-tile"><small>${t('guColor')}</small><span class="gu-swatch" style="--sw:${swCol}"></span><b>${L.flow.colors[up]}</b></div>
      <div class="gu-tile"><small>${t('guDir')}</small><span class="gu-ico-wrap">${gSvg(dir < 0 ? '<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="9"/>' : `<circle cx="12" cy="12" r="9"/><path d="M12 6l2.2 5.2L12 18l-2.2-6.8z" transform="rotate(${deg} 12 12)" fill="currentColor" stroke="none"/>`)}</span><b>${where}</b></div>
      <div class="gu-tile"><small>${t('guTime')}</small><span class="gu-ico-wrap">${gSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>')}</span><b>${ELEMENT_TIME[up]}</b></div>
      <div class="gu-tile"><small>${t('guDo')}</small><span class="gu-ico-wrap">${gSvg('<path d="M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7z"/>')}</span><b class="do">${L.elementTip[ELEMENTS[up]]}</b></div></div>
    ${near ? `<button type="button" class="guide-near" data-person="${near.id}">${elArt(up, 'xs')}<span>${t('guNear', { w: whereText(near), x: elName(up) })}</span><b aria-hidden="true">›</b></button>` : mySky().p ? `<p class="guide-near plain">${elArt(up, 'xs')}<span>${t('guNone', { x: elName(up) })}</span></p>` : ''}
    <div class="button-row"><button type="button" class="secondary-button small-button" data-action="match">${t('guCall')}</button></div><p class="fine-print">${t('guWhy')}</p></section>`;
}

// ---------------------------------------------------------------- the person next to me
export const meetCode = () => `${ELEMENTS[todayEl()]}-${reading().mode}`;
export const meetOk = x => { const [e, m] = String(x).split('-'); return ELEMENTS.includes(e) && Object.hasOwn(TYPES, m || ''); };
/** A QR code as an inline picture. */
export async function qr(url) {
  const { default: qrcode } = await import('../vendor/qrcode/qrcode.js'), q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return `<svg class="qr" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR"><rect x="-3" y="-3" width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#141953"/></svg>`;
}
export async function matchBox(url) {
  return `<h2 id="dialogTitle">${t('mtTitle')}</h2><p>${t('mtLead')}</p>${await qr(url)}<p class="center">${orb(todayEl())} <b>${t('elToday', { x: elName(todayEl()) })}</b></p><div class="button-row"><button type="button" class="secondary-button" data-action="match-share">${t('share')}</button></div>`;
}
/** What two elements can do together, seen from the first one. */
export const together = (a, b) => { const r = relation(a, b), [name, tip] = L.flow.team[r]; return `<div class="together-box">${pairLine(a, b, r)}<h3>${name}</h3><p>${tip}</p><p class="muted">${elName(a)}: ${L.flow.roles[a]} · ${elName(b)}: ${L.flow.roles[b]}</p></div>`; };
export function meetPage(code) {
  const [k, m] = code.split('-'), b = ELEMENTS.indexOf(k), a = todayEl(), side = (label, e, mode) => `<div>${e < 0 ? '<i class="el-orb big none"><b>?</b></i>' : orb(e, 'big')}<small>${label}</small><b>${e < 0 ? '?' : elName(e)}</b><span>${mode ? `${letters(mode)} ${typeName(mode)}` : ''}</span></div>`;
  return `<section class="subpage meet"><h1 class="subpage-title">${t('mtTitle')}</h1><div class="card meet-two">${side(t('mtMe'), a, a < 0 ? '' : reading().mode)}<i class="meet-link" aria-hidden="true">✦</i>${side(t('mtOther'), b, m)}</div>${a < 0 ? `<a class="primary-button" href="#draw">${t('mtGo')} ${arrow}</a>` : `<div class="card"><h2>${t('mtTeam')}</h2>${together(a, b)}</div><div class="button-row"><button type="button" class="primary-button" data-action="match">${t('mtBack')}</button><a class="secondary-button" href="#sky">${t('skyMore')}</a></div>`}<p class="fine-print">${t('funNote')}</p></section>`;
}

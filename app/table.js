// Today's table: two to eight people, each on their own phone (or all on one). One person leads, every screen follows.
import { t, L } from './i18n.js';
import { state, today, reading, setProfile, keep } from './store.js';
import { ELEMENTS, ELEMENT_COLOR, relation, rng, hash, code } from './engine.js';
import { esc, arrow, luckImg } from './views.js';
import { orb, qr } from './flow.js';
import { prepare, paint } from './charm.js';
import { live } from './cloud.js';
const A = 'daily-play/assets/', MAX = 8, KEPT = 'todayluck-tables';
const BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
export const tableOk = x => x === 'solo' || /^[a-z2-9]{8}$/.test(x || '');
const btn = (text, act, cls = 'primary-button', extra = '') => `<button type="button" class="${cls}" data-tb="${act}" ${extra}>${text}</button>`;
const mine = () => { try { return JSON.parse(localStorage.getItem(KEPT)) || []; } catch { return []; } };
const remember = list => { try { localStorage.setItem(KEPT, JSON.stringify(list.slice(-20))); } catch {} };
const animalHere = () => reading().animal ?? -1;
const face = (s, cls = '') => `<i class="tb-face ${cls}" style="--c:${ELEMENT_COLOR[ELEMENTS[s.el]]}">${s.animal >= 0 ? luckImg('animal', s.animal) : `<b>${esc([...s.name][0])}</b>`}</i>`;
const animals = () => `<fieldset class="tb-animals"><legend>${t('tbAnimal')}</legend><div>${L.animals.map((x, i) => `<label><input type="radio" name="animal" value="${i}"><span>${luckImg('animal', i, true, 'loading="lazy"')}<b>${x}</b></span></label>`).join('')}</div></fieldset>`;
const mini = big => `<div class="tb-mini ${big ? 'big' : ''}" aria-hidden="true">${[2, 10, 4, 7, 5].map((a, i) => `<span style="--i:${i}">${luckImg('animal', a)}</span>`).join('')}<b>🥂</b></div>`;

export const homeCard = () => `<section class="card table-home">${mini()}<h3>${t('tbTitle')}</h3><p>${t('tbHome')}</p><a class="primary-button small-button" href="#table">${t('tbMake')} ${arrow}</a></section>`;
export const startPage = () => `<section class="subpage table-page"><h1 class="subpage-title">${t('tbTitle')}</h1><p class="lead">${t('tbLead')}</p>${mini(true)}<div class="button-row">${btn(`${t('tbMake')} ${arrow}`, 'make')}<a class="secondary-button" href="#table/solo">${t('tbSolo')}</a></div><p class="fine-print">${t('tbNote')}<br>${t('tbKeep')}</p></section>`;
export const logTables = list => list.filter(x => L.table.types[x.k]).map(x => `<p><b>${L.table.types[x.k][0]}</b> · ${t('tbCount', { n: x.n })}</p>`).join('');

// ---------------------------------------------------------------- in the cloud
export async function make() {
  const { F, db, uid } = await live(true), c = code(8);
  await F.setDoc(F.doc(db, 'tables', c), { owner: uid, host: uid, step: 0, n: 0, show: false, seed: code(6), at: F.serverTimestamp() }); remember([...mine(), { c, own: 1, at: Date.now() }]); return c;
}
/** Clear away tables this device opened or sat at: yesterday's, or all of them when the account goes. */
export async function sweep(all) {
  const old = mine().filter(x => all || Date.now() - x.at > 20 * 36e5); if (!old.length) return; const { F, db, uid } = await live(false); if (!uid) return;
  for (const x of old) { if (x.own) await clear(x.c).catch(() => {}); else await F.deleteDoc(F.doc(db, 'tables', x.c, 'seats', uid)).catch(() => {}); } remember(mine().filter(x => !old.some(y => y.c === x.c)));
}
async function clear(c) { const { F, db } = await live(false), s = await F.getDocs(F.collection(db, 'tables', c, 'seats')); await Promise.all(s.docs.map(x => F.deleteDoc(x.ref))); await F.deleteDoc(F.doc(db, 'tables', c)); }

// ---------------------------------------------------------------- what the table says. Same seed, same answer on every phone
export function mix(d, seats) {
  const n = [0, 0, 0, 0, 0], r = rng(d.seed + seats.map(s => s.id).sort().join()); seats.forEach(s => n[s.el]++);
  const top = Math.max(...n), tops = [0, 1, 2, 3, 4].filter(i => n[i] === top), none = [0, 1, 2, 3, 4].filter(i => !n[i]), el = tops[Math.floor(r() * tops.length)], pairs = [];
  seats.forEach((a, i) => seats.slice(i + 1).forEach(b => pairs.push({ a, b, rel: relation(a.el, b.el), k: r() }))); pairs.sort((x, y) => x.k - y.k);
  const good = pairs.find(p => p.rel === 1 || p.rel === 4) || pairs.find(p => p.rel === 0), spark = pairs.find(p => p !== good && (p.rel === 2 || p.rel === 3));
  return { n, el, type: none.length ? el : 5, lack: none.length ? none[Math.floor(r() * none.length)] : -1, good, spark };
}
const base = d => hash(d.seed) % 1000;
const toast = (d, m) => L.table.toasts[m.type === 5 ? (base(d) + d.n) % 5 : m.el][(base(d) + d.n) % 4];
const leader = (d, seats) => seats[(base(d) + d.n) % seats.length];
export function roles(d, seats) { const r = rng(d.seed + 'roles'), o = L.table.roles.map((_, i) => i); for (let i = o.length - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return Object.fromEntries(seats.map((s, i) => [s.id, o[i % o.length]])); }
export function tally(d, seats) { const v = {}, cast = seats.filter(s => s.v && s.vn === d.n); cast.forEach(s => { if (seats.some(x => x.id === s.v)) v[s.v] = (v[s.v] || 0) + 1; }); const max = Math.max(0, ...Object.values(v)); return { v, max, win: max ? seats.filter(s => v[s.id] === max) : [], done: cast.length }; }

// ---------------------------------------------------------------- one table on the screen
export function sit(root, id, { link, say, gone, calm, confirm, made }) {
  const solo = id === 'solo', stops = []; let d = null, seats = [], me = '', dead = false, last = '', counting = false, lost = false, F = null, db = null, busy = false, charm = null;
  const host = () => solo || d?.host === me, seated = () => solo || seats.some(s => s.id === me), name = s => esc(s.name);
  const set = async patch => { if (solo) { d = { ...d, ...patch }; render(); } else await F.updateDoc(F.doc(db, 'tables', id), patch); };
  const reset = solo ? { pick: '' } : {};
  function seat(nick, animal) {
    if (!solo && animal >= 0 && !state.profile.birth) setProfile({ pick: { ...state.profile.pick, animal } });
    // with a birthday it is today's own element; with only an animal, the animal's
    const r = reading(), a = !solo && r.animal >= 0 ? r.animal : animal; return { name: nick.slice(0, 12), animal: a, el: solo || !state.profile.birth ? BRANCH_ELEMENT[a] : r.top };
  }
  async function enter(f) {
    const nick = f.name.value.trim(), known = !solo && animalHere() >= 0, pick = f.animal?.value; if (!nick) { f.name.focus(); return say(t('tbNeedName')); } if (!known && !pick) return say(t('tbNeedAnimal')); if (seats.length >= MAX) return say(t('tbFull')); if (busy) return;
    const s = seat(nick, known ? animalHere() : +pick); if (solo) { seats.push({ id: `p${Date.now()}`, ...s }); return render(); }
    busy = true; try { const u = await live(true); me = u.uid; await F.setDoc(F.doc(db, 'tables', id, 'seats', me), { ...s, at: F.serverTimestamp() }); if (!mine().some(x => x.c === id)) remember([...mine(), { c: id, at: Date.now() }]); render(); } catch (e) { console.warn('table', e.code || e.message); say(t('cloudOff')); } finally { busy = false; }
  }
  async function act(k, b) {
    if (busy || counting) return; const v = b.dataset.v;
    if (k === 'vote') { if (solo) return d.show ? set({ pick: v }) : null; if (d.show) return; navigator.vibrate?.(12); }
    if (k === 'close' && !solo) return confirm(); if (k === 'save') return charm && charm.toBlob(x => made(x), 'image/png');
    busy = true; b.disabled = true;
    try {
      if (k === 'vote') await F.updateDoc(F.doc(db, 'tables', id, 'seats', me), { v, vn: d.n });
      else if (k === 'step') await set({ step: +v, show: false, ...reset }); else if (k === 'show') await set({ show: true });
      else if (k === 'more') await set({ n: d.n + 1, show: false, ...reset }); else if (k === 'again') await set({ step: 1, n: d.n + 1, show: false, seed: code(6), ...reset });
      else if (k === 'host') await set({ host: me }); else if (k === 'close') gone();
      else if (k === 'out') { if (solo && v) { seats = seats.filter(s => s.id !== v); render(); } else { await F.deleteDoc(F.doc(db, 'tables', id, 'seats', me)); gone(); } }
    } catch (e) { console.warn('table', e.code || e.message); say(t('cloudOff')); } finally { busy = false; b.disabled = false; }
  }

  const bar = (...x) => host() ? `<div class="button-row tb-bar">${x.join('')}</div>` : `<div class="tb-bar wait"><p>${t('tbHost', { x: name(seats.find(s => s.id === d.host) || { name: '…' }) })}<small>${t('tbHostWait')}</small></p>${seated() ? btn(t('tbTake'), 'host', 'text-link') : ''}</div>`;
  const round = (mid, o = {}) => `<div class="tb-round ${o.cls || ''}"><div class="tb-top">${mid}</div>${seats.map((s, i) => {
    const a = (i / seats.length) * Math.PI * 2 - Math.PI / 2, tag = o.tap ? 'button' : 'div';
    return `<${tag} class="tb-seat ${o.on?.(s) ? 'on' : ''} ${o.win?.(s) ? 'win' : ''}" style="--x:${Math.cos(a).toFixed(3)};--y:${Math.sin(a).toFixed(3)};--i:${i}" ${o.tap ? `type="button" data-tb="vote" data-v="${esc(s.id)}" aria-pressed="${!!o.on?.(s)}"` : ''}>${face(s)}<b>${name(s)}</b>${o.note?.(s) || ''}</${tag}>`;
  }).join('')}</div>`;
  const pair = (k, p) => p ? `<div class="tb-pair ${k}"><small>${t(k === 'good' ? 'tbPair' : 'tbSpark')}</small><p>${face(p.a)}<span aria-hidden="true">${k === 'good' ? '💛' : '⚡'}</span>${face(p.b)}</p><b>${name(p.a)} · ${name(p.b)}</b></div>` : '';
  const form = () => `<form id="tbSit" class="card tb-form"><label class="field">${t('tbName')}<input name="name" maxlength="12" autocomplete="off" placeholder="${t('tbNameHint')}" value="${solo ? '' : esc((state.profile.name || '').slice(0, 12))}"></label>${!solo && animalHere() >= 0 ? `<p class="tb-known">${luckImg('animal', animalHere())}<span>${t('tbAnimal')} <b>${L.animals[animalHere()]}</b></span></p>` : animals()}<button class="primary-button">${solo ? t('tbAdd') : t('tbSit')} ${arrow}</button><p class="fine-print">${t('tbKeep')}</p></form>`;
  const row = () => `<p class="tb-count">${t('tbWait', { n: seats.length })}</p><div class="tb-row">${seats.map(s => `<div class="tb-seat flat">${face(s)}<b>${name(s)}${!solo && s.id === me ? ` <small>(${t('tbMe')})</small>` : ''}</b>${solo ? btn('×', 'out', 'tb-x', `data-v="${esc(s.id)}" aria-label="${name(s)} ${t('tbOut')}"`) : ''}</div>`).join('')}</div>`;
  const to = (text, step, cls = 'primary-button', extra = '') => btn(text, 'step', cls, `data-v="${step}" ${extra}`);

  function body() {
    const T = L.table, m = seats.length ? mix(d, seats) : null, title = x => `<h1 class="subpage-title">${x}</h1>`;
    if (!seated()) return `${title(t('tbTitle'))}<div class="tb-sitting">${row()}</div>${seats.length >= MAX ? `<p class="card">${t('tbFull')}</p>` : form()}`;
    if (!d.step || seats.length < 2) return `${title(t('tbTitle'))}${solo ? '' : `<div class="card tb-invite"><div class="tb-qr" data-qr></div><p><b>${t('tbScan')}</b></p><button type="button" class="secondary-button small-button" data-action="table-link">${t('tbLink')}</button></div>`}<div class="tb-sitting">${row()}</div>${solo && seats.length < MAX ? form() : ''}${bar(to(`${t('tbStart')} ${arrow}`, 1, 'primary-button', seats.length < 2 ? 'disabled' : ''))}${seats.length < 2 ? `<p class="muted center">${t('tbNeed')}</p>` : ''}`;
    if (d.step === 1) return `${title(T.types[m.type][0])}${round(m.type === 5 ? ELEMENTS.map((_, i) => orb(i)).join('') : orb(m.el, 'big'))}<p class="tb-say">${T.types[m.type][1]}</p><p class="tb-lack">${m.lack < 0 ? T.lackNone : T.lack[m.lack]}</p><div class="tb-pairs">${pair('good', m.good)}${pair('spark', m.spark)}</div>${bar(to(`${t('tbToastGo')} ${arrow}`, 2))}`;
    if (d.step === 2) {
      const x = toast(d, m), l = leader(d, seats);
      return `<h1 class="sr-only">${t('tbSteps')[2]}</h1><div class="tb-toast"><p><small>${t('tbLeader', { x: name(l) })}</small><b>“${x[0]}”</b></p><p class="all"><small>${t('tbAll')}</small><b>“${x[1]}”</b></p></div>${round('<span class="tb-clink">🥂</span>', { cls: d.show ? 'clink' : '', win: s => s.id === l.id })}${bar(d.show ? to(`${t('tbRoleGo')} ${arrow}`, 3) : btn(t('tbCheers'), 'show'), btn(t('tbOther'), 'more', 'secondary-button'))}`;
    }
    if (d.step === 3) {
      const r = roles(d, seats);
      return `${title(t('tbSteps')[3])}<div class="tb-roles ${d.show ? 'open' : ''}">${seats.map((s, i) => { const x = T.roles[r[s.id]]; return `<div class="tb-role ${s.id === me ? 'me' : ''}" style="--i:${i}"><div class="in"><div class="front">${face(s)}<b>${name(s)}</b></div><div class="back">${d.show ? `<i aria-hidden="true">${x[0]}</i><small>${name(s)}</small><b>${x[1]}</b><p>${x[2]}</p>` : ''}</div></div></div>`; }).join('')}</div>${bar(d.show ? to(`${t('tbVoteGo')} ${arrow}`, 4) : btn(t('tbFlip'), 'show'))}`;
    }
    if (d.step === 4) {
      const q = T.questions[(base(d) + d.n) % T.questions.length], job = T.missions[(base(d) * 7 + d.n * 3) % T.missions.length], y = solo ? { win: seats.filter(s => s.id === d.pick), v: {}, done: 0 } : tally(d, seats), open = d.show && (!solo || !!d.pick), my = seats.find(s => s.id === me);
      const result = y.win.length ? `<div class="card tb-mission"><h2>${t(y.win.length > 1 ? 'tbTie' : 'tbWinner', { x: y.win.map(name).join(', ') })}</h2><small>${t('tbMission')}</small><p>${job}</p></div>` : `<p class="tb-say">${t('tbNobody')}</p>`;
      const ask = `<p class="tb-say">${solo ? t(d.show ? 'tbPointWho' : 'tbPoint') : t('tbVoteLead')}</p>${solo ? '' : `<p class="muted center">${t('tbVoted', { n: y.done, m: seats.length })}</p>`}`;
      const next = open ? btn(`${t('tbNextQ')} ${arrow}`, 'more') : solo ? (d.show ? '' : btn(t('tbPointGo'), 'show')) : btn(t('tbOpen'), 'show', 'primary-button', y.done ? '' : 'disabled');
      return `<p class="kicker tb-kick">${t('tbSteps')[4]}</p><h1 class="tb-q">${q}</h1>${round(`<span class="tb-mark">${open ? '!' : '?'}</span>`, { cls: open ? 'reveal' : '', tap: solo ? d.show : !d.show, on: s => !solo && !d.show && my?.vn === d.n && my.v === s.id, win: s => open && y.win.includes(s), note: s => open && !solo && y.v[s.id] ? `<em>${t('tbVotes', { n: y.v[s.id] })}</em>` : '' })}${open ? result : ask}${bar(next, to(t('tbEnd'), 5, 'secondary-button'))}<p class="fine-print">${t('tbNote')}</p>`;
    }
    const leave = solo || d.owner === me ? btn(t('tbClose'), 'close', 'text-link') : btn(t('tbOut'), 'out', 'text-link');
    return `${title(t('tbEndTitle'))}<div class="tb-charm"><canvas width="1080" height="1920" role="img" aria-label="${T.types[m.type][0]}"></canvas></div><div class="button-row">${btn(t('tbSave'), 'save')}${host() ? btn(t('tbAgain'), 'again', 'secondary-button') : ''}</div><p class="center">${leave}</p>${host() ? '' : bar()}<p class="fine-print">${t('tbNote')}</p>`;
  }
  async function finalCharm() {
    const m = mix(d, seats), x = toast(d, m), cv = root.querySelector('.tb-charm canvas'), y = L.table.types[m.type]; keep(today(), 'tables', { id, k: m.type, n: seats.length });
    const p = await prepare({ title: y[0], line: [`“${x[0]}”`, `“${x[1]}”`], sub: t('tbCount', { n: seats.length }), paper: ['#dfeedd', '#ffd9d2', '#ffe27a', '#eceef5', '#e3ecff', '#fff3cf'][m.type], back: ['#2f7d46', '#f05f53', '#b98515', '#5d6480', '#243ed3', '#141953'][m.type], foot: `${today().replaceAll('-', '.')} · ${t('tbToday')}`, faces: seats.map(s => ({ name: s.name, color: ELEMENT_COLOR[ELEMENTS[s.el]], src: s.animal >= 0 ? `${A}animal/${String(s.animal).padStart(2, '0')}-s.webp` : '' })) });
    if (dead || !cv.isConnected) return; charm = cv; const c = cv.getContext('2d'), end = () => { cv.dataset.done = 1; }; if (calm) { paint(c, p, 1); return end(); }
    const t0 = performance.now(), go = now => { if (dead || !cv.isConnected) return; const k = Math.min(1, (now - t0) / 2600); paint(c, p, k); if (k < 1) requestAnimationFrame(go); else { end(); navigator.vibrate?.([18, 40, 30]); } }; requestAnimationFrame(go);
  }
  /** 3, 2, 1 on every phone at once. */
  async function count(after) {
    if (calm) return after(); counting = true; const o = Object.assign(document.createElement('div'), { className: 'tb-count321' }); o.setAttribute('aria-hidden', 'true'); document.body.append(o);
    for (const x of ['3', '2', '1', solo && d.step === 4 ? '👉' : t('tbClink')]) { if (dead) break; const s = document.createElement('b'); s.textContent = x; o.replaceChildren(s); navigator.vibrate?.(x.length > 1 ? [60, 40, 90] : 25); await s.animate([{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .25 }, { transform: 'scale(.92)', opacity: 1, offset: .75 }, { transform: 'scale(.7)', opacity: 0 }], { duration: 720, easing: 'ease-out' }).finished; }
    o.remove(); counting = false; if (!dead) after();
  }
  function render() {
    if (dead || lost || counting) return; if (!d) { root.innerHTML = `<section class="subpage table-page"><p class="muted">${t('loading')}</p></section>`; return; }
    if (!seated() && root.querySelector('#tbSit') && seats.length < MAX) { root.querySelector('.tb-sitting').innerHTML = row(); return; }
    const key = [d.step, d.n, d.show, seated(), d.seed].join('/'), fresh = key !== last, was = last.split('/'); last = key;
    if (fresh && d.show && was[2] === 'false' && +was[0] === d.step && (d.step === 2 || solo && d.step === 4)) return void count(() => { last = [d.step, d.n, d.show, seated(), d.seed].join('/'); draw(true); });
    if (d.step === 5 && !fresh && seated() && charm?.isConnected) return; draw(fresh);
  }
  function draw(fresh) {
    const y = scrollY, on = seated() && d.step && seats.length > 1;
    root.innerHTML = `<section class="subpage table-page at-${d.step} ${fresh ? 'fresh' : ''}">${on ? `<ol class="tb-steps">${t('tbSteps').map((x, i) => `<li class="${i === d.step ? 'now' : i < d.step ? 'past' : ''}" ${i === d.step ? 'aria-current="step"' : ''}><span>${x}</span></li>`).join('')}</ol>` : ''}${body()}</section>`;
    const q = root.querySelector('[data-qr]'); if (q) qr(link(id)).then(x => { q.innerHTML = x; }); scrollTo({ top: fresh ? 0 : y, behavior: 'instant' }); if (on && d.step === 5) finalCharm(); if (fresh && d.step === 4 && d.show) navigator.vibrate?.([30, 30, 60]);
  }
  const bye = () => { if (dead) return; lost = true; root.innerHTML = `<section class="subpage table-page"><h1 class="subpage-title">${t('tbTitle')}</h1><p class="card">${t('tbGone')}</p>${btn(`${t('tbMake')} ${arrow}`, 'make')}</section>`; };
  if (solo) { d = { step: 0, n: 0, show: false, seed: code(6), pick: '' }; render(); } else {
    render(); live(false).then(x => {
      if (dead) return; ({ F, db } = x); me = x.uid; const when = s => s.at?.toMillis?.() || 0;
      stops.push(F.onSnapshot(F.doc(db, 'tables', id), s => { if (!s.exists()) return bye(); d = s.data(); render(); }, bye),
        F.onSnapshot(F.collection(db, 'tables', id, 'seats'), s => { seats = s.docs.map(q => ({ id: q.id, ...q.data({ serverTimestamps: 'estimate' }) })).filter(q => q.el >= 0 && q.el < 5 && typeof q.name === 'string').sort((a, b) => when(a) - when(b) || (a.id < b.id ? -1 : 1)).slice(0, MAX); if (d) render(); }, () => {}));
    }).catch(() => say(t('cloudOff')));
  }
  return { act, enter, id, close: async () => { try { await clear(id); gone(); } catch { say(t('cloudOff')); } }, dispose() { dead = true; stops.forEach(f => f()); document.querySelector('.tb-count321')?.remove(); } };
}

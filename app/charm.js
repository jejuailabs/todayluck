// The charm workshop: pick a worry or a wish, the brush writes it, the seal lands, and it can be kept as a wallpaper or given away.
import { t, L, lang } from './i18n.js';
import { state, today, reading, entries, keep, dayOf } from './store.js';
import { rng } from './engine.js';
import { esc, arrow, luckImg } from './views.js';
import { FONT, BRAND, wrap, block, load } from './media.js';
const A = 'daily-play/assets/', W = 1080, H = 1920;
/** id: [shelf, paper, backdrop] */
export const CHARMS = { offwork: [0, '#ffe27a', '#f05f53'], monday: [0, '#ded5f0', '#141953'], stage: [0, '#ffd9d2', '#141953'], exam: [0, '#fff3cf', '#243ed3'], meeting: [0, '#dfeedd', '#f05f53'], reply: [1, '#ffd9d2', '#243ed3'], groupchat: [1, '#dfeedd', '#141953'], nagging: [1, '#ffe27a', '#243ed3'], crush: [1, '#ffe4ec', '#f05f53'],
  sleep: [2, '#ded5f0', '#1d2468'], mental: [2, '#fff3cf', '#f05f53'], cringe: [2, '#e3ecff', '#243ed3'], wallet: [3, '#ffe27a', '#141953'], parcel: [3, '#fff3cf', '#c8e83a'], snack: [3, '#ffd9d2', '#141953'], pass: [3, '#ffe27a', '#f05f53'] };
export const charmOk = id => id === 'own' || Object.hasOwn(CHARMS, id);
const made = () => entries(today(), 'charms'), madeOne = id => made().find(x => x.id === id);
const pic = (id, small = true) => `${A}charm/${id}${small ? '-s' : ''}.webp`;
const strength = id => 77 + Math.floor(rng(state.profile.seed + today() + id)() * 23);
const words = (id, text) => id === 'own' ? [text || t('cmOwn'), ...L.charm.own] : L.charm.items[id];
/** Three that fit today: how the person feels, what day it is, what they do, then luck. */
export function picks() {
  const out = [], m = dayOf(today())?.mood, day = new Date(today() + 'T12:00:00Z').getUTCDay(), job = state.profile.job, add = (...x) => x.forEach(i => out.includes(i) || out.push(i));
  if (m && m < 3) add('mental', 'sleep'); if (day === 1 || day === 0) add('monday'); if (day === 5) add('offwork'); if (job === 'student') add('exam'); if (job === 'seek') add('pass');
  const r = rng(state.profile.seed + today() + '/charm'), rest = Object.keys(CHARMS); while (out.length < 3) add(rest[Math.floor(r() * rest.length)]); return out.slice(0, 3);
}

// ---------------------------------------------------------------- the paper
const BRUSH = 'M452 246 a17 17 0 1 0 .1 0 M540 226 a17 17 0 1 0 .1 0 M628 246 a17 17 0 1 0 .1 0 M352 322 C420 300 480 306 540 306 C600 306 660 300 728 322 M540 306 L540 338 L462 356 L618 384 L462 412 L618 440 L540 458 L540 506 M340 356 C252 352 248 466 334 464 C398 460 390 386 336 392 C306 397 310 430 334 430 M740 356 C828 352 832 466 746 464 C682 460 690 386 744 392 C774 397 770 430 746 430 M430 506 C470 486 500 524 540 506 C580 488 610 524 650 506';
let brush = null;
const ease = x => 1 - (1 - x) ** 3, span = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
function ground(d) {
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'); x.fillStyle = d.back; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#ffffff'; x.globalAlpha = .13; x.lineWidth = 4; for (let j = 0; j < 26; j++) for (let i = -1; i < 8; i++) for (const r of [84, 58, 32]) { x.beginPath(); x.arc(i * 168 + (j % 2 ? 84 : 0), j * 84 + 30, r, Math.PI, 0); x.stroke(); } x.globalAlpha = 1;
  const k = 44, a = 110, b = 150, r = W - 110, e = H - 130, edge = m => { x.beginPath(); x.moveTo(a + k + m, b + m); x.lineTo(r - k - m, b + m); x.quadraticCurveTo(r - k - m, b + k + m, r - m, b + k + m); x.lineTo(r - m, e - k - m); x.quadraticCurveTo(r - k - m, e - k - m, r - k - m, e - m); x.lineTo(a + k + m, e - m); x.quadraticCurveTo(a + k + m, e - k - m, a + m, e - k - m); x.lineTo(a + m, b + k + m); x.quadraticCurveTo(a + k + m, b + k + m, a + k + m, b + m); x.closePath(); };
  x.save(); x.shadowColor = '#00000055'; x.shadowBlur = 50; x.shadowOffsetY = 22; edge(0); x.fillStyle = d.paper; x.fill(); x.restore();
  x.save(); edge(0); x.clip(); const n = rng('paper'); x.globalAlpha = .05; x.strokeStyle = '#6b4a12'; x.lineWidth = 2; for (let i = 0; i < 240; i++) { const px = a + n() * (r - a), py = b + n() * (e - b), g = n() * 6.3; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(g) * 20, py + Math.sin(g) * 20, px + Math.cos(g + .6) * 46, py + Math.sin(g + .6) * 46); x.stroke(); } x.restore();
  x.strokeStyle = '#d93a30'; x.lineWidth = 9; edge(24); x.stroke(); x.lineWidth = 3; edge(40); x.stroke(); return c;
}
/** Everything the painter needs, loaded once. */
export async function prepare(d) {
  if (!brush) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('d', BRUSH); brush = { path: new Path2D(BRUSH), n: s.getTotalLength() }; }
  const faces = d.faces && await Promise.all(d.faces.map(async f => ({ ...f, img: f.src ? await load(f.src).catch(() => null) : null })));
  const [img, seal] = await Promise.all([d.pic ? load(d.pic) : null, d.seal ? load(d.seal).catch(() => null) : null]); return { ...d, faces, img, sealImg: seal, ground: ground(d) };
}
/** p runs 0..1: the brush, the picture, the words, then the seal. */
export function paint(x, d, p) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(d.ground, 0, 0); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const b = ease(span(p, 0, .42)), im = span(p, .18, .6), w = span(p, .48, .78), s = span(p, .9, 1);
  x.save(); x.strokeStyle = '#d93a30'; x.lineCap = x.lineJoin = 'round'; x.globalAlpha = .1; x.lineWidth = 15; x.stroke(brush.path); if (b > 0) { x.globalAlpha = 1; x.setLineDash([brush.n * b, brush.n * 2]); x.stroke(brush.path); } x.restore();
  if (d.faces) ring(x, d, p); else { x.save(); x.globalCompositeOperation = 'multiply'; const z = 770, px = (W - z) / 2, py = 450; x.globalAlpha = .13; x.drawImage(d.img, px, py, z, z); if (im > 0) { x.globalAlpha = 1; x.beginPath(); x.arc(W / 2, py + z / 2, ease(im) * 560, 0, 7); x.clip(); x.drawImage(d.img, px, py, z, z); } x.restore(); }
  x.fillStyle = '#a3231b'; let size = 124; x.font = `900 ${size}px ${FONT}`; let lines = [d.title]; while (size > 84 && x.measureText(d.title).width > 760) x.font = `900 ${size -= 4}px ${FONT}`; if (x.measureText(d.title).width > 760) lines = wrap(x, d.title, 760).slice(0, 2);
  const y0 = lines.length > 1 ? 1228 : 1270; x.globalAlpha = .12 + .88 * w; lines.forEach((l, i) => x.fillText(l, W / 2, y0 + i * size * 1.12)); const y1 = y0 + (lines.length - 1) * size * 1.12;
  x.fillStyle = '#141953'; x.globalAlpha = w; let y = y1 + 78; for (const l of [].concat(d.line)) y = block(x, l, W / 2, y, 690, 41, 1.34, 750); if (d.sub) { x.fillStyle = '#a3231b'; y = block(x, d.sub, W / 2, y + 20, 690, 32, 1.34, 700); }
  x.fillStyle = '#141953'; x.textAlign = 'left'; x.font = `900 42px ${BRAND}`; x.fillText('TODAYLUCK', 196, 1692); x.font = `700 29px ${FONT}`; x.fillText(d.foot, 196, 1650); x.globalAlpha = 1; x.textAlign = 'center';
  if (s > 0) { const k = 1 + (1 - ease(s)) * 1.5; x.save(); x.translate(800, 1620); x.rotate(-.16); x.scale(k, k); x.globalAlpha = Math.min(1, s * 2); x.fillStyle = '#d93a30'; x.beginPath(); x.arc(0, 0, 106, 0, 7); x.fill(); x.strokeStyle = d.paper; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 95, 0, 7); x.stroke();
    if (d.sealImg) { x.save(); x.beginPath(); x.arc(0, -8, 66, 0, 7); x.clip(); x.drawImage(d.sealImg, -66, -74, 132, 132); x.restore(); } else { x.fillStyle = d.paper; x.font = `900 104px "Batang","Songti SC","Yu Mincho",serif`; x.fillText(d.sealLetter || '吉', 0, 30); }
    if (d.sealText) { x.font = `800 22px ${FONT}`; const q = Math.min(190, x.measureText(d.sealText).width + 26); x.fillStyle = '#d93a30'; x.beginPath(); x.roundRect(-q / 2, 50, q, 36, 18); x.fill(); x.fillStyle = d.paper; x.fillText(d.sealText, 0, 76, 176); } x.restore(); }
}
/** The people of one table, arriving one by one around it. */
function ring(x, d, p) {
  const n = d.faces.length, R = n < 3 ? 165 : n < 5 ? 190 : 225, q = n < 3 ? 135 : n < 5 ? 112 : n < 7 ? 92 : 78, cy = 830; x.save(); x.fillStyle = '#ffffff88'; x.beginPath(); x.arc(W / 2, cy, R + 12, 0, 7); x.fill(); x.strokeStyle = '#d93a30'; x.lineWidth = 5; x.setLineDash([4, 16]); x.lineCap = 'round'; x.stroke(); x.restore();
  for (const names of [false, true]) d.faces.forEach((f, i) => {
    const k = ease(span(p, .2 + i / n * .3, .42 + i / n * .3)), a = i / n * Math.PI * 2 - (n === 2 ? Math.PI : Math.PI / 2); if (!k) return; const far = R + (1 - k) * 260; x.save(); x.globalAlpha = k; x.translate(W / 2 + Math.cos(a) * far * 1.12, cy + Math.sin(a) * far);
    if (!names) { x.fillStyle = f.color; x.beginPath(); x.arc(0, 0, q + 9, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(0, 0, q, 0, 7); x.clip(); if (f.img) x.drawImage(f.img, -q * 1.12, -q * 1.12, q * 2.24, q * 2.24); x.restore(); x.restore(); return; }
    x.font = `850 30px ${FONT}`; const w = Math.min(230, x.measureText(f.name).width + 34); x.fillStyle = '#141953'; x.beginPath(); x.roundRect(-w / 2, q - 18, w, 46, 23); x.fill(); x.fillStyle = '#fff'; x.fillText(f.name, 0, q + 16, 206); x.restore();
  });
}
/** Everything the painter needs for one charm. `opts.recipient` / `opts.note` turn it into a personalised gift charm:
 *  the recipient is engraved under the art and becomes the seal letter (their own seal), with the cheer line below. */
export function charmData(id, text = '', opts = {}) {
  const { gift = false, recipient = '', note = '' } = opts;
  const r = reading(), w = words(id, text), [, paper, back] = CHARMS[id] || [0, '#fff3cf', '#141953'], a = gift ? -1 : r.animal >= 0 ? r.animal : -1;
  const rec = String(recipient || '').trim().slice(0, 12), cheer = String(note || '').trim().slice(0, 40), custom = !!(rec || cheer);
  const sub = custom ? [rec ? t('shForPerson', { x: rec }) : '', cheer].filter(Boolean).join(' · ') : L.charm.boost[r.top];
  return { id, title: w[0], line: w[1], sub, paper, back, pic: pic(id, false), seal: custom ? '' : a >= 0 ? `${A}animal/${String(a).padStart(2, '0')}-s.webp` : '',
    sealText: custom ? (rec ? t('cmFor', { x: rec }) : t('shSealGift')) : a >= 0 ? t('cmFor', { x: L.animals[a].replace(/^属|[（(].*$/g, '') }) : '',
    sealLetter: custom ? (rec ? [...rec][0] : '吉') : '', foot: `${today().replaceAll('-', '.')} · ${t('cmToday')} ${strength(id)}%` };
}
const data = (id, text, gift) => charmData(id, text, { gift });

// ---------------------------------------------------------------- pages
const tile = (id, text) => `<a class="charm-tile${madeOne(id) ? ' made' : ''}" href="#charm/${id}" style="--p:${(CHARMS[id] || [0, '#fff3cf'])[1]}"><img src="${pic(id)}" alt="" loading="lazy"><b>${esc(words(id, text)[0])}</b></a>`;
export function shelf() {
  const mine = made();
  return `<section class="subpage charm-page"><h1 class="subpage-title">${t('cmTitle')}</h1><p class="lead">${t('cmLead')}</p>
    <a class="card charm-shop-banner" href="#shop"><span class="charm-shop-copy"><small>${t('shBetaTag')}</small><b>${t('shTitle')}</b><span>${t('shHome')}</span></span><em>${t('shShelfCta')} ${arrow}</em></a>
    ${mine.length ? `<section><h2>${t('cmMine')}</h2><div class="charm-grid">${mine.map(x => tile(x.id, x.text)).join('')}</div></section>` : ''}
    <section><h2>${t('cmPick')}</h2><div class="charm-grid best">${picks().map(i => tile(i)).join('')}</div></section>
    ${t('cmKinds').map((k, n) => `<section><h2>${k}</h2><div class="charm-grid">${Object.keys(CHARMS).filter(i => CHARMS[i][0] === n).map(i => tile(i)).join('')}</div></section>`).join('')}
    <form id="charmOwn" class="card charm-own"><img src="${pic('own')}" alt=""><div><h2>${t('cmOwn')}</h2><label class="field">${t('cmOwnLead')}<input name="text" maxlength="14" autocomplete="off" placeholder="${t('cmOwnHint')}"></label><button class="primary-button small-button">${t('cmOwnGo')} ${arrow}</button></div></form>
    <p class="fine-print">${t('cmNote')}</p></section>`;
}
const facts = (id, text) => { const w = words(id, text); return `<dl class="charm-facts"><dt>${t('cmPower')}</dt><dd>${w[1]}</dd><dt>${t('cmUse')}</dt><dd>${w[2]}</dd><dt>${t('cmSmall')}</dt><dd>${w[3]}</dd></dl>`; };
export const homeCard = () => `<section class="card charm-home"><div class="charm-fan" aria-hidden="true">${picks().map(i => `<span style="--p:${CHARMS[i][1]}"><img src="${pic(i)}" alt=""></span>`).join('')}</div><h3>${t('cmTitle')}</h3><p>${t('cmHome')}</p><div class="button-row charm-home-links"><a class="primary-button small-button" href="#charm">${t('cmGo')} ${arrow}</a><a class="secondary-button small-button" href="#shop">${t('shNav')} ${arrow}</a></div></section>`;
export const logCharms = date => { const l = entries(date, 'charms'); return l.length ? `<p class="charm-log">${l.filter(x => charmOk(x.id)).map(x => `<span><img src="${pic(x.id)}" alt="" loading="lazy">${esc(words(x.id, x.text)[0])}</span>`).join('')}</p>` : ''; };

/** One charm on the desk. Returns what the page can ask of it. */
export function desk(root, id, { gift = false, own = '', onSeal, calm }) {
  const done = !gift && madeOne(id), text = own || done?.text || '', d = data(id, text, gift); let ready = null, raf = 0, dead = false, full = false;
  root.innerHTML = `<section class="subpage charm-desk ${gift ? 'sent' : ''}"><div class="charm-stage"><canvas width="${W}" height="${H}" role="img" aria-label="${esc(d.title)}"></canvas>${gift ? `<button type="button" class="charm-envelope" data-action="charm-make"><img src="${A}envelope.webp" alt=""><b>${t('cmOpen')}</b></button>` : `<button type="button" class="charm-stamp" data-action="charm-make">${t('cmMake')}</button>`}</div>
    <div class="charm-side"><p class="kicker">${gift ? t('cmGot') : t('cmTitle')}</p><h1 class="subpage-title">${gift ? '?' : esc(d.title)}</h1><div class="charm-text" ${gift ? 'hidden' : ''}>${facts(id, text)}</div><p class="charm-status" role="status"></p>
    <div class="button-row charm-make">${gift ? '' : `<button type="button" class="primary-button" data-action="charm-make">${t('cmMake')}</button>`}</div>
    <div class="charm-after" hidden><div class="button-row"><button type="button" class="primary-button" data-action="charm-save">${t('cmSave')}</button>${gift ? `<a class="secondary-button" href="#charm">${t('cmBack')}</a>` : `<button type="button" class="secondary-button" data-action="charm-gift">${t('cmGift')}</button>`}</div><p class="muted">${t('cmTill')}</p></div>
    ${gift ? '' : `<a class="text-link" href="#charm">${t('cmAgain')} ›</a>`}<p class="fine-print">${t('cmNote')}</p></div></section>`;
  const cv = root.querySelector('canvas'), x = cv.getContext('2d'), $ = s => root.querySelector(s);
  const finish = () => { full = true; $('.charm-stamp')?.remove(); cv.dataset.done = 1; $('.charm-make').hidden = true; $('.charm-after').hidden = false; $('.charm-text').hidden = false; $('h1').textContent = d.title; $('.charm-status').textContent = t('cmDone'); };
  const loaded = prepare(d).then(r => { ready = r; if (!dead) { paint(x, r, done ? 1 : 0); cv.dataset.ready = 1; if (done) finish(); } });
  async function make() {
    if (full || raf) return; raf = 1; root.querySelectorAll('[data-action=charm-make]').forEach(b => { b.disabled = true; }); $('.charm-status').textContent = t('cmMaking'); $('.charm-stamp')?.classList.add('busy'); try { await loaded; } catch { raf = 0; root.querySelectorAll('[data-action=charm-make]').forEach(b => { b.disabled = false; }); $('.charm-status').textContent = t('retry'); return; } if (dead) return;
    const seal = () => { if (!gift) keep(today(), 'charms', { id, ...(id === 'own' ? { text } : {}) }); navigator.vibrate?.([18, 40, 30]); finish(); if (!calm) { cv.animate([{ transform: 'none' }, { transform: 'translateY(9px) rotate(.5deg) scale(1.012)' }, { transform: 'translateY(-4px) rotate(-.3deg)' }, { transform: 'none' }], { duration: 340, easing: 'ease-out' }); const r = cv.getBoundingClientRect(); onSeal?.(r.left + r.width * .74, r.top + r.height * .845); } };
    if (calm) { $('.charm-envelope')?.remove(); paint(x, ready, 1); return seal(); }
    const env = $('.charm-envelope'); if (env) { await env.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.05) rotate(-2deg)', opacity: 1, offset: .35 }, { transform: 'translateY(70%) scale(.8) rotate(6deg)', opacity: 0 }], { duration: 620, easing: 'ease-in-out' }).finished; env.remove(); cv.animate([{ transform: 'translateY(60px) scaleY(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1.15)' }); }
    cv.scrollIntoView({ block: 'center', behavior: 'smooth' }); const t0 = performance.now(), T = 3000; const step = now => { if (dead) return; const p = Math.min(1, (now - t0) / T); paint(x, ready, p); if (p < 1) raf = requestAnimationFrame(step); else seal(); }; raf = requestAnimationFrame(step);
  }
  return { make, title: d.title, id, done: () => full, blob: () => new Promise(r => cv.toBlob(r, 'image/png')), dispose() { dead = true; cancelAnimationFrame(raf); } };
}

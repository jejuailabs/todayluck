// The week on a receipt (#recap): Monday to Sunday, read from what was really kept, printed from the little machine.
import { t, L, fmtDate, typeName } from './i18n.js';
import { state, today, reading, entries } from './store.js';
import { ELEMENTS, ELEMENT_COLOR, TYPES, addDays, rng } from './engine.js';
import { arrow, MOOD_COLOR } from './views.js';
import { FONT, BRAND, wrap, load } from './media.js';
const W = 900, PAD = 70, INK = '#141953', RED = '#d93a30', PLAYS = ['draw', 'frequency', 'cookie', 'tarot', 'numbers'], LISTS = [['spreads', 'rcSpreads'], ['dreams', 'rcDreams'], ['charms', 'rcCharms'], ['tables', 'rcTables']];
const dow = d => new Date(d + 'T12:00:00Z').getUTCDay(), monday = d => addDays(d, -((dow(d) + 6) % 7)), dots = d => d.replaceAll('-', '.');
const kept = d => { const x = state.days[d]; return !!x && (Object.keys(x.done || {}).length > 0 || !!x.mood || !!x.quest?.done || LISTS.some(([k]) => entries(d, k).length)); };

/** Everything the receipt says about the week that starts on this Monday. */
export function weekOf(from) {
  const td = today(), dates = Array.from({ length: 7 }, (_, i) => addDays(from, i)), on = dates.filter(d => d <= td && kept(d)), get = d => state.days[d] || {};
  const moods = dates.map(d => d <= td && +get(d).mood || 0), marked = moods.filter(Boolean), avg = marked.length ? marked.reduce((a, b) => a + b, 0) / marked.length : 0, energy = [0, 0, 0, 0, 0];
  for (const d of on) reading(d).energy.forEach((n, i) => { energy[i] += n; });
  const count = f => on.filter(f).length, items = [...PLAYS.map(k => [t(k + 'Short'), count(d => get(d).done?.[k])]), ...LISTS.map(([k, name]) => [t(name), on.reduce((n, d) => n + entries(d, k).length, 0)]), [t('caQuest'), count(d => get(d).quest?.done)]].filter(x => x[1]);
  const met = {}; for (const d of on) { const x = get(d); if (x.done?.draw && Object.hasOwn(TYPES, x.mode || '')) met[x.mode] = (met[x.mode] || 0) + 1; }
  const best = marked.length > 1 && Math.max(...moods) > Math.min(...marked) ? moods.lastIndexOf(Math.max(...moods)) : -1, cardDay = [...on].reverse().filter(d => get(d).done?.tarot && L.tarot[get(d).tarot]).sort((a, b) => (get(b).mood || 0) - (get(a).mood || 0))[0];
  const top = energy.indexOf(Math.max(...energy)), lack = energy.indexOf(Math.min(...energy));
  return { from, to: dates[6], open: dates[6] >= td, days: on.length, moods, avg, energy, top, lack, tier: !avg ? 1 : avg <= 2.5 ? 0 : avg >= 3.7 ? 2 : 1, items, total: items.reduce((n, x) => n + x[1], 0) + marked.length, me: Object.entries(met).sort((a, b) => b[1] - a[1])[0]?.[0] || '', best, card: cardDay ? get(cardDay).tarot : -1, name: String(state.profile.name || '').slice(0, 12) };
}
const thisWeek = () => monday(today()), firstWeek = () => { const all = Object.keys(state.days).filter(kept).sort(); return all.length ? monday(all[0]) : thisWeek(); };
/** This week, or the last one while this week is still empty. */
const startWeek = () => { const now = thisWeek(), was = addDays(now, -7); return !weekOf(now).days && weekOf(was).days ? was : now; };

const mini = '<div class="rc-mini" aria-hidden="true"><b></b><p><i></i><i></i><i></i><i></i></p></div>';
export function card(wide) { const w = weekOf(startWeek()); return `<section class="card rc-card${wide ? ' wide' : ''}">${mini}<div><h3>${t('rcTitle')}</h3><p>${w.days ? t('rcHome', { n: w.days }) : t('rcEmpty')}</p><a class="primary-button small-button" href="#recap">${t('rcGo')} ${arrow}</a></div></section>`; }
/** On the home page only when a week is about to close or has just closed. */
export const homeRecap = () => { const d = dow(today()), w = weekOf(startWeek()); return w.days >= 2 && (d === 0 || d >= 5 || !w.open) ? card() : ''; };

// ---------------------------------------------------------------- the paper
const fit = (x, text, width, size, weight = 800, min = 24) => { do x.font = `${weight} ${size}px ${FONT}`; while (x.measureText(text).width > width && (size -= 2) > min); return size; };
/** Wrapped lines, a little smaller when the last one would hold only a character or two. */
const tidy = (x, text, width, size, weight) => { for (let s = size; ; s -= 2) { x.font = `${weight} ${s}px ${FONT}`; const l = wrap(x, text, width); if (l.length < 2 || l.at(-1).length > 3 || s <= size - 8) return l; } };
async function paper(w, seal) {
  const [img, stamp] = await Promise.all([w.me ? load(`daily-play/assets/vibe/${w.me}.webp`).catch(() => null) : null, load('daily-play/assets/charm/tl-seal.webp').catch(() => null)]);
  const c = Object.assign(document.createElement('canvas'), { width: W, height: 3600 }), x = c.getContext('2d'), R = W - PAD, [title, line] = L.recap.weeks[w.top][w.tier]; let y = 0, sealY = 0;
  x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, 3600); x.fillStyle = INK; x.textBaseline = 'alphabetic';
  const mid = (s, size, weight, gap, color = INK, face) => { x.textAlign = 'center'; x.fillStyle = color; if (face) x.font = `${size}px ${face}`; else fit(x, s, W - PAD * 2, size, weight); y += gap; x.fillText(s, W / 2, y); };
  const rule = (gap = 40) => { y += gap; x.save(); x.strokeStyle = '#14195366'; x.lineWidth = 3; x.setLineDash([14, 11]); x.beginPath(); x.moveTo(PAD, y); x.lineTo(R, y); x.stroke(); x.restore(); };
  const row = (a, b, size = 38, weight = 750, gap = 60) => { y += gap; x.fillStyle = INK; x.textAlign = 'right'; fit(x, b, 420, size, 900); x.fillText(b, R, y); const bw = x.measureText(b).width; x.textAlign = 'left'; fit(x, a, R - PAD - bw - 60, size, weight); x.fillText(a, PAD, y); const aw = x.measureText(a).width; x.save(); x.fillStyle = '#14195355'; for (let i = PAD + aw + 18; i < R - bw - 16; i += 15) x.fillRect(i, y - 7, 5, 5); x.restore(); };
  mid('TODAYLUCK', 92, 900, 128, INK, BRAND); mid(t('rcTitle'), 40, 900, 60, RED); mid(`${dots(w.from)} – ${dots(w.to).slice(5)}${w.name ? `  ·  ${w.name}` : ''}`, 33, 700, 50, '#4d5379'); if (w.open) mid(t('rcSoFar', { n: w.days }), 29, 700, 42, '#6a7090'); rule(34);
  if (img) { const z = 270; x.save(); x.beginPath(); x.roundRect((W - z) / 2, y + 22, z, z, 40); x.clip(); x.drawImage(img, (W - z) / 2, y + 22, z, z); x.restore(); y += z + 14; }
  x.textAlign = 'center'; x.fillStyle = INK; let size = fit(x, title, W - PAD * 2, 78, 950, 62); if (x.measureText(title).width > W - PAD * 2) { size = 72; x.font = `950 ${size}px ${FONT}`; } for (const l of wrap(x, title, W - PAD * 2)) { y += size * 1.16; x.fillText(l, W / 2, y); }
  x.fillStyle = '#3d4470'; y += 14; for (const l of tidy(x, line, W - PAD * 2 - 20, 36, 700)) { y += 50; x.fillText(l, W / 2, y); } rule();
  // the seven days as bars: the better the day, the taller the bar
  const cw = (W - PAD * 2) / 7, base = y + 74 + Math.max(2, ...w.moods) * 24; w.moods.forEach((m, i) => { const cx = PAD + cw * (i + .5), h = m ? 26 + m * 24 : 14; x.fillStyle = m ? MOOD_COLOR[m] : '#e4e5ec'; x.beginPath(); x.roundRect(cx - 30, base - h, 60, h, 14); x.fill(); if (i === w.best) { x.fillStyle = RED; x.font = `900 34px ${FONT}`; x.fillText('★', cx, base - h - 8); } x.fillStyle = INK; x.font = `800 30px ${FONT}`; x.fillText(t('weekday')[(i + 1) % 7], cx, base + 42); }); y = base + 46;
  row(t('rcMood'), w.avg ? `${w.avg.toFixed(1)} / 5` : t('rcNoMood')); rule(30); y -= 4;
  for (const [a, n] of w.items) row(a, `× ${n}`, 37, 700, 56); if (w.items.length) rule(28); row(t('rcTotal'), String(w.total), 48, 950, 66); rule(32);
  if (w.best >= 0) row(t('rcBest'), fmtDate(addDays(w.from, w.best), { weekday: 'long' })); if (w.me) row(t('rcMe'), typeName(w.me)); if (w.card >= 0) row(t('rcCard'), L.tarot[w.card][0]); row(t('rcTop'), L.elements[ELEMENTS[w.top]]);
  const sum = w.energy.reduce((a, b) => a + b, 0) || 1; y += 32; let at = PAD; x.save(); x.beginPath(); x.roundRect(PAD, y, W - PAD * 2, 34, 17); x.clip(); w.energy.forEach((n, i) => { const g = (W - PAD * 2) * n / sum; x.fillStyle = ELEMENT_COLOR[ELEMENTS[i]]; x.fillRect(at, y, g + 1, 34); at += g; }); x.restore(); y += 34;
  // what is carried over to next week
  const tip = tidy(x, L.recap.carry[w.lack], W - PAD * 2 - 64, 34, 700), tipFont = x.font, bh = 92 + tip.length * 46; y += 34; x.fillStyle = INK; x.beginPath(); x.roundRect(PAD, y, W - PAD * 2, bh, 24); x.fill(); x.textAlign = 'left'; x.fillStyle = '#c8ff2e'; const head = t('rcCarry', { x: L.elements[ELEMENTS[w.lack]] }); fit(x, head, W - PAD * 2 - 64, 36, 900); x.fillText(head, PAD + 32, y + 56); x.fillStyle = '#fff'; x.font = tipFont; tip.forEach((l, i) => x.fillText(l, PAD + 32, y + 106 + i * 46)); y += bh;
  const r = rng('recap/' + w.from); y += 40; x.fillStyle = INK; sealY = y + 62; for (let i = PAD; i < PAD + 520;) { const g = 3 + Math.floor(r() * 4) * 3; x.fillRect(i, y, g, 74); i += g + 4 + Math.floor(r() * 3) * 3; } y += 124; x.textAlign = 'left'; x.fillStyle = '#4d5379'; fit(x, t('rcThanks'), 530, 31, 750); x.fillText(t('rcThanks'), PAD, y);
  if (seal && stamp) { x.save(); x.translate(W * SEAL.x, sealY); x.rotate(SEAL.turn * Math.PI / 180); x.globalCompositeOperation = 'multiply'; x.globalAlpha = .9; x.drawImage(stamp, -SEAL.size / 2, -SEAL.size / 2, SEAL.size, SEAL.size); x.restore(); }
  // the torn edge
  const H = Math.ceil(y + 66), out = Object.assign(document.createElement('canvas'), { width: W, height: H }), o = out.getContext('2d'); o.beginPath(); o.moveTo(0, 0); o.lineTo(W, 0); o.lineTo(W, H - 24); for (let i = 0; i < 30; i++) o.lineTo(W - (i + .5) * W / 30, H - (i % 2 ? 24 : 2)); o.lineTo(0, H - 24); o.closePath(); o.clip(); o.drawImage(c, 0, 0);
  return { canvas: out, H, sealY };
}
const SEAL = { x: .81, size: 196, turn: -13 };
/** The picture to keep: the paper on a coloured ground, 1080 × 1920. */
async function picture(w) {
  const { canvas, H } = await paper(w, true), c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 }), x = c.getContext('2d'), k = Math.min(1, 1800 / H), pw = W * k, ph = H * k;
  x.fillStyle = ['#cfe6cf', '#ff8f7f', '#ffdf64', '#d9dcea', '#9fb4ff'][w.top]; x.fillRect(0, 0, 1080, 1920); x.fillStyle = '#ffffff2e'; for (let i = -1920; i < 1080; i += 120) { x.beginPath(); x.moveTo(i, 1920); x.lineTo(i + 60, 1920); x.lineTo(i + 1980, 0); x.lineTo(i + 1920, 0); x.fill(); }
  x.save(); x.translate(540, 960); x.rotate(-.012); x.shadowColor = '#14195355'; x.shadowBlur = 46; x.shadowOffsetY = 20; x.drawImage(canvas, -pw / 2, -ph / 2, pw, ph); x.restore(); return new Promise(r => c.toBlob(r, 'image/png'));
}

// ---------------------------------------------------------------- the page
export function play(root, { calm, made, fail }) {
  let from = startWeek(), dead = false, turn = 0, shown = '', live = [];
  const stop = () => { live.forEach(a => a.cancel()); live = []; };
  async function show(run) {
    const w = weekOf(from), me = ++turn, key = JSON.stringify(w), now = thisWeek(); stop(); shown = key;
    root.innerHTML = `<section class="subpage rc-page"><h1 class="subpage-title">${t('rcTitle')}</h1><p class="subpage-lead">${t('rcLead')}</p>
      <nav class="rc-weeks" aria-label="${t('rcTitle')}"><button type="button" class="icon-button" data-recap="prev" aria-label="${t('rcPrev')}" ${from <= firstWeek() ? 'disabled' : ''}>‹</button><b>${fmtDate(w.from, { month: 'short', day: 'numeric' })} – ${fmtDate(w.to, { month: 'short', day: 'numeric' })}</b><button type="button" class="icon-button" data-recap="next" aria-label="${t('rcNext')}" ${from >= now ? 'disabled' : ''}>›</button></nav>
      <div class="rc-machine" aria-hidden="true"><b>TODAYLUCK</b><i></i><span></span></div>
      ${w.days ? `<div class="rc-feed"><div class="rc-paper"></div></div><ul class="sr-only">${w.items.map(([a, n]) => `<li>${a} ${n}</li>`).join('')}</ul><div class="button-row center-row rc-actions"><button type="button" class="primary-button" data-recap="save">${t('rcSave')}</button><button type="button" class="text-link" data-recap="again">${t('rcAgain')}</button></div>` : `<div class="rc-feed"><div class="rc-paper rc-none"><p>${t('rcEmpty')}</p><a class="primary-button small-button" href="#draw">${t('drawBtn')} ${arrow}</a></div></div>`}</section>`;
    if (!w.days) return; const page = root.querySelector('.rc-page'), box = root.querySelector('.rc-paper');
    const { canvas, H, sealY } = await paper(w, false); if (dead || me !== turn) return;
    const [title, line] = L.recap.weeks[w.top][w.tier]; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `${title}. ${line}`); box.append(canvas);
    const seal = Object.assign(new Image(), { src: 'daily-play/assets/charm/tl-seal.webp', alt: '', className: 'rc-seal' }); Object.assign(seal.style, { left: SEAL.x * 100 + '%', top: sealY / H * 100 + '%', width: SEAL.size / W * 100 + '%', transform: `translate(-50%,-50%) rotate(${SEAL.turn}deg)` }); box.append(seal);
    if (!run || calm) return page.classList.add('ready');
    // fed out line by line: quick pulls with a breath between them, then one long pull
    page.classList.add('printing'); const r = rng('feed/' + w.from), pulls = 15, frames = [{ transform: 'translateY(-100%)', offset: 0 }]; for (let i = 1, p = 0; i <= pulls; i++) { p = i === pulls ? 1 : Math.min(.94, p + .04 + r() * .045); const o = i / pulls; frames.push({ transform: `translateY(${(p - 1) * 100}%)`, offset: o - .022 }); if (i < pulls) frames.push({ transform: `translateY(${(p - 1) * 100}%)`, offset: o }); } frames.push({ transform: 'none', offset: 1 });
    seal.style.opacity = 0; const feed = box.animate(frames, { duration: 3400, easing: 'linear' }); live.push(feed);
    try { await feed.finished; } catch { return; } if (dead || me !== turn) return; page.classList.remove('printing');
    live.push(box.animate([{ transform: 'none' }, { transform: 'translateY(9px) rotate(-.7deg)', offset: .4 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' })); seal.style.opacity = '';
    const hit = seal.animate([{ opacity: 0, transform: `translate(-50%,-50%) rotate(${SEAL.turn - 14}deg) scale(2.3)` }, { opacity: .95, transform: `translate(-50%,-50%) rotate(${SEAL.turn}deg) scale(.93)`, offset: .7 }, { transform: `translate(-50%,-50%) rotate(${SEAL.turn}deg) scale(1)` }], { duration: 420, delay: 260, fill: 'backwards', easing: 'cubic-bezier(.3,0,.3,1)' }); live.push(hit);
    try { await hit.finished; } catch { return; } if (dead || me !== turn) return; navigator.vibrate?.(35); page.classList.add('ready');
  }
  show(true);
  return {
    /** New records arrived (sign-in on another device, for one): print again only what changed. */
    refresh() { if (JSON.stringify(weekOf(from)) !== shown) show(false); },
    async act(k, b) {
      if (k === 'save') { b.disabled = true; try { const blob = await picture(weekOf(from)); if (!dead) made(blob, `TODAYLUCK_week_${from}.png`); } catch { fail(); } finally { b.disabled = false; } return; }
      if (k === 'prev') from = addDays(from, -7); if (k === 'next') from = addDays(from, 7); await show(true);
    },
    dispose() { dead = true; stop(); },
  };
}

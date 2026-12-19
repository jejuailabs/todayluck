// A line for where the person is in life, and one minute that tops up the element today is short of.
import { t, L } from './i18n.js';
import { state, today, reading, setDay, setProfile } from './store.js';
import { ELEMENTS, ELEMENT_COLOR, addDays } from './engine.js';
import { arrow } from './views.js';
import { orb } from './flow.js';
import { prepare, paint } from './charm.js';
const dayNo = d => Math.floor(Date.parse(d) / 864e5), SECONDS = 60;
const stage = () => L.care.stages[state.profile.stage] ? state.profile.stage : '';
const LOOK = [['#dfeedd', '#2f7d46'], ['#ffd9d2', '#f05f53'], ['#ffe27a', '#b98515'], ['#eceef5', '#5d6480'], ['#e3ecff', '#243ed3']], PIC = { student: 'exam', seeker: 'pass', rookie: 'meeting', mid: 'offwork', lead: 'mental', owner: 'wallet', parent: 'sleep', me: 'stage' };

/** Heavy for a while: the last three days that have a mood, all within a week, were all low. */
export function heavy(date = today()) { const m = []; for (let i = 0; i < 7 && m.length < 3; i++) { const x = state.days[addDays(date, -i)]?.mood; if (x) m.push(x); } return m.length === 3 && m.every(x => x <= 2); }
function word(date = today()) { const s = stage(), low = state.days[date]?.mood <= 2 ? 0 : 1, all = L.care.lines[s][low]; return all[(dayNo(date) + s.length) % all.length]; }
export function questOf(date = today()) { const kept = state.days[date]?.quest; if (kept) return { el: kept.e, n: kept.i, done: !!kept.done }; const el = reading(date).lack, all = L.care.quests[el]; return { el, n: dayNo(date) % all.length, done: false }; }
const count = () => Object.values(state.days).filter(x => x.quest?.done).length;

export function card() {
  const s = stage(), q = questOf(), [name] = L.care.quests[q.el][q.n];
  return `<section class="card care-card" id="careCard"><h3>${t('caTitle')}</h3>${heavy() ? `<div class="care-help"><p>${t('caHard')}</p><b>${t('caCall')}</b>${L.care.help.map(([who, no, url]) => `<a href="${url}" ${url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}><span>${who}</span><strong>${no}</strong></a>`).join('')}</div>` : ''}
    ${s ? `<figure class="care-line"><figcaption><span aria-hidden="true">${L.care.stages[s][0]}</span> ${L.care.stages[s][1]} <button type="button" class="text-link" data-care="change">${t('caChange')}</button></figcaption><blockquote>${word()}</blockquote><button type="button" class="secondary-button small-button" data-care="keep">${t('caKeep')}</button></figure>` : picker()}
    <div class="care-quest ${q.done ? 'done' : ''}" style="--c:${ELEMENT_COLOR[ELEMENTS[q.el]]}">${orb(q.el)}<p><small>${t('caQuest')} · ${q.done ? t('caDone') : t('caNeed', { x: L.elements[ELEMENTS[q.el]] })}</small><b>${name}</b></p>${q.done ? '<i class="care-check" aria-hidden="true">✓</i>' : `<a class="primary-button small-button" href="#quest">${t('caStart')}</a>`}</div></section>`;
}
const picker = () => `<p>${t('caPickLead')}</p><div class="care-stages" role="group" aria-label="${t('caPick')}">${Object.entries(L.care.stages).map(([id, [pic, x]]) => `<button type="button" data-care="stage" data-v="${id}" aria-pressed="${state.profile.stage === id}"><i aria-hidden="true">${pic}</i>${x}</button>`).join('')}</div>`;
export const refresh = () => { const c = document.querySelector('#careCard'); if (c) c.outerHTML = card(); };
/** Buttons on the card. */
export function act(k, b, { made }) {
  if (k === 'stage') { setProfile({ stage: b.dataset.v }); refresh(); document.querySelector('.care-line')?.classList.add('fresh'); return; }
  if (k === 'change') { const f = b.closest('.care-line'); f.outerHTML = picker(); return; }
  if (k === 'keep') { b.disabled = true; return keepsake().then(made).finally(() => { b.disabled = false; }); }
}
async function keepsake() {
  const s = stage(), look = LOOK[questOf().el], c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
  paint(c.getContext('2d'), await prepare({ title: L.care.stages[s][1], line: word(), paper: look[0], back: look[1], pic: `daily-play/assets/charm/${PIC[s]}.webp`, foot: `${today().replaceAll('-', '.')} · ${t('caTitle')}` }), 1); return new Promise(r => c.toBlob(r, 'image/png'));
}
export const log = x => x?.quest?.done && L.care.quests[x.quest.e]?.[x.quest.i] ? `<p>${orb(x.quest.e)} <b>${L.care.quests[x.quest.e][x.quest.i][0]}</b></p>` : '';

/** The minute itself: a ring that fills, one small step every twenty seconds. The clock is the real one, so a hidden tab stays right. */
export function play(root, { calm, cheer, back }) {
  const q = questOf(), [name, ...steps] = L.care.quests[q.el][q.n], date = today(); let t0 = 0, id = 0, dead = false, at = -1;
  const el = `<p class="kicker">${t('caQuest')} · ${t('caNeed', { x: L.elements[ELEMENTS[q.el]] })}</p><h1>${name}</h1>`, page = body => { root.innerHTML = `<section class="subpage quest-page" style="--c:${ELEMENT_COLOR[ELEMENTS[q.el]]}">${el}${body}</section>`; };
  const ring = mid => `<div class="quest-ring ${t0 && !calm ? 'on' : ''}"><svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="106"/><circle class="fill" cx="120" cy="120" r="106" pathLength="1"/></svg><i></i><div>${mid}</div></div>`;
  const finish = () => { clearInterval(id); if (!questOf(date).done) setDay(date, { quest: { e: q.el, i: q.n, done: 1 } }); done(true); };
  function done(now) { page(`<div class="quest-done ${now && !calm ? 'fresh' : ''}"><i class="el-orb big"></i><b>✓</b></div><h2>${t('caDone')}</h2><p>${t('caDoneLead')}<br><strong>${t('caTotal', { n: count() })}</strong></p><a class="primary-button" href="#today">${t('caBack')} ${arrow}</a>`); if (now) { navigator.vibrate?.([20, 40, 30]); cheer(root.querySelector('.quest-done'), q.el); } }
  function tick() {
    if (dead) return; const s = (performance.now() - t0) / 1000, k = Math.min(2, Math.floor(s / 20)); if (s >= SECONDS) return finish(); root.querySelector('.fill').style.strokeDashoffset = 1 - s / SECONDS; root.querySelector('[data-left]').textContent = t('caLeft', { n: Math.ceil(SECONDS - s) });
    if (k !== at) { at = k; const p = root.querySelector('[data-step]'); p.textContent = steps[k]; if (!calm) p.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' }); root.querySelectorAll('.quest-dots i').forEach((x, i) => x.classList.toggle('on', i <= k)); if (k) navigator.vibrate?.(30); }
  }
  function start() { t0 = performance.now(); page(`${ring('<b data-left></b>')}<p class="quest-step" data-step aria-live="polite"></p><div class="quest-dots" aria-hidden="true"><i></i><i></i><i></i></div><div class="button-row center-row"><button type="button" class="text-link" data-quest="did">${t('caDid')}</button><button type="button" class="text-link" data-quest="stop">${t('caStop')}</button></div>`); tick(); id = setInterval(tick, 250); }
  if (q.done) done(false); else page(`${ring(orb(q.el, 'big'))}<ol class="quest-list">${steps.map(x => `<li>${x}</li>`).join('')}</ol><div class="button-row"><button type="button" class="primary-button" data-quest="start">${t('caStart')} ${arrow}</button></div><p class="fine-print">${t('caNote')}</p>`);
  return { act(k) { if (k === 'start') start(); else if (k === 'did') finish(); else { clearInterval(id); back(); } }, dispose() { dead = true; clearInterval(id); } };
}

// The 64-type detail measurement and the rarity ladder. Route: #rarity
// steps: base (pick the 16 vibe) → quiz (6 two-way taps) → result (my 64 type + the full ladder).
import { t, L, lang, typeName } from './i18n.js';
import { state, setProfile } from './store.js';
import { TYPE_IDS, TYPES, TYPE_COLOR, letters, axesFromType } from './engine.js';
import { RANK, TIERS, isValidSub, code64, rarityInfo, fourOf, score64 } from './types64.js';

const A = 'daily-play/assets/';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let st = null, root = null, opts = null;

const savedSub = () => isValidSub(state.profile.sub) ? state.profile.sub : '';

/** Start the page fresh from the saved profile. Called on every route entry. */
export function enter() {
  const p = state.profile, sub = savedSub();
  st = { step: !p.type ? 'base' : sub ? 'result' : 'intro', qIdx: 0, answers: [], sub: sub || '', filter: 'all', manual: false, pick: p.type || '' };
}

export function play(el, o = {}) {
  root = el; opts = o;
  if (!st) enter();
  if (!state.profile.type && st.step !== 'base') st.step = 'base';
  root.addEventListener('click', onClick);
  draw();
  return { dispose: () => { if (root) root.removeEventListener('click', onClick); root = null; } };
}

function draw(top) {
  if (!root) return;
  root.innerHTML = page();
  if (top) scrollTo({ top: 0, behavior: 'instant' });
}

// ---------------------------------------------------------------- actions
function onClick(e) {
  const b = e.target.closest('[data-r]'); if (!b || !root?.contains(b)) return;
  const v = b.dataset.v || '';
  switch (b.dataset.r) {
    case 'base': return pickBase(v);
    case 'start': st.step = 'quiz'; st.qIdx = 0; st.answers = []; return draw(true);
    case 'ans': return answer(+v);
    case 'back': if (st.qIdx > 0) { st.qIdx--; draw(); } else { st.step = savedSub() ? 'result' : 'intro'; draw(); } return;
    case 'retake': st.manual = false; st.step = 'quiz'; st.qIdx = 0; st.answers = []; return draw(true);
    case 'sub': return setSub(b.dataset.axis === '0' ? v + curSub().slice(1) : curSub()[0] + v);
    case 'sub-set': return setSub(v);
    case 'save': setProfile({ sub: st.sub }); opts?.toast?.(t('savedSub')); st.manual = false; return draw();
    case 'manual': st.step = 'result'; st.manual = true; st.sub = savedSub() || 'AH'; return draw(true);
    case 'cancel-manual': st.manual = false; st.sub = savedSub(); return draw();
    case 'edit-base': st.step = 'base'; return draw(true);
    case 'filter': st.filter = v; return draw();
    case 'share': return shareMe();
  }
}
const curSub = () => isValidSub(st.sub) ? st.sub : savedSub() || 'AH';

function pickBase(id) {
  if (!TYPES[id]) return;
  if (state.profile.type !== id) setProfile({ type: id, axes: axesFromType(id) });
  st.pick = id; st.sub = savedSub(); st.qIdx = 0; st.answers = []; st.manual = false;
  st.step = st.sub ? 'result' : 'quiz';
  draw(true);
}
function answer(v) {
  if (v !== 0 && v !== 1) return;
  st.answers[st.qIdx] = v;
  if (st.qIdx < L.rarity.questions.length - 1) { st.qIdx++; return draw(); }
  const sub = score64(st.answers);
  st.sub = sub; st.manual = false; st.step = 'result';
  setProfile({ sub }); opts?.toast?.(t('savedSub'));
  draw(true);
}
/** Change one or both detail letters. Already-measured types save right away; a preview waits for Save. */
function setSub(next) {
  if (!isValidSub(next)) return;
  st.sub = next;
  if (savedSub() && !st.manual) setProfile({ sub: next });
  draw();
}
function shareMe() {
  const id = state.profile.type, sub = curSub(), info = rarityInfo(id, sub); if (!info) return;
  const text = t('shareText64', { code: info.code, nick: L.rarity.combos[sub][0], n: info.rank, tier: L.rarity.tiers[info.tier] });
  opts?.share?.(text, `${location.origin}/?l=${lang}#rarity`);
}

// ---------------------------------------------------------------- steps
function baseStep() {
  const cur = state.profile.type || st.pick;
  return `<div class="card r-base">
    <h2>${t('pickBaseTitle')}</h2><p class="muted">${t('pickBaseDesc')}</p>
    <div class="r-base-grid">${TYPE_IDS.map(id => `<button type="button" data-r="base" data-v="${id}" aria-pressed="${id === cur}" style="--c:${TYPE_COLOR[id]}">
      <img src="${A}vibe/${id}-s.webp" alt="" loading="lazy"><strong>${letters(id)}</strong><span>${esc(typeName(id))}</span></button>`).join('')}</div>
    <p class="r-base-more"><a class="text-link" href="#quiz">${t('pickBaseQuiz')} ›</a></p>
  </div>`;
}

function introStep() {
  const p = state.profile, tr = L.rarity.traits;
  return `<div class="card r-intro">
    <div class="r-intro-head">
      <img src="${A}vibe/${p.type}-s.webp" alt="">
      <div><small>${t('myBase')}</small><strong>${letters(p.type)} · ${esc(typeName(p.type))}</strong><span class="code-chip">${p.type}</span></div>
    </div>
    <p>${t('rarityIntroLead', { code: letters(p.type), name: esc(typeName(p.type)) })}</p>
    <div class="r-axes">
      <div class="r-axis"><b>${esc(tr.A[0])}</b><i aria-hidden="true"></i><span>${esc(tr.O[0])}</span></div>
      <p class="muted">${esc(tr.A[1])}</p>
      <div class="r-axis"><b>${esc(tr.H[0])}</b><i aria-hidden="true"></i><span>${esc(tr.C[0])}</span></div>
      <p class="muted">${esc(tr.H[1])}</p>
    </div>
    <div class="button-row"><button type="button" class="primary-button" data-r="start">${t('introStart')}</button><button type="button" class="secondary-button" data-r="manual">${t('introManual')}</button></div>
    <p class="r-change"><button type="button" class="text-link" data-r="edit-base">${t('introChangeBase')}</button></p>
  </div>`;
}

function quizStep() {
  const qs = L.rarity.questions, q = qs[st.qIdx];
  return `<section class="quiz r-quiz">
    <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="${qs.length}" aria-valuenow="${st.qIdx + 1}"><i style="width:${st.qIdx / qs.length * 100}%"></i></div>
    <p class="muted r-progress-text">${t('quizProgress', { i: st.qIdx + 1, n: qs.length })} · ${t('quizHint')}</p>
    <h2 class="statement r-q">${esc(q[0])}</h2>
    <div class="r-opts">${[0, 1].map(v => `<button type="button" data-r="ans" data-v="${v}"><span>${esc(q[1][v])}</span><i aria-hidden="true">›</i></button>`).join('')}</div>
    <button type="button" class="text-link r-back" data-r="back">${t('quizBack')}</button>
  </section>`;
}

function axisSeg(ax, l, r, cur) {
  const tr = L.rarity.traits;
  return `<div class="seg r-axis-seg" role="group" aria-label="${t('toggleTitle')}">
    <button type="button" data-r="sub" data-axis="${ax}" data-v="${l}" aria-pressed="${cur[ax] === l}">${esc(tr[l][0])}</button>
    <button type="button" data-r="sub" data-axis="${ax}" data-v="${r}" aria-pressed="${cur[ax] === r}">${esc(tr[r][0])}</button></div>`;
}

function resultStep() {
  const p = state.profile, saved = savedSub(), sub = curSub(), info = rarityInfo(p.type, sub);
  if (!info) return baseStep();
  const tier = TIERS[info.tier], tierName = L.rarity.tiers[info.tier], combo = L.rarity.combos[sub], tr = L.rarity.traits, pending = sub !== saved;
  const four = fourOf(p.type).map(x => { const ti = TIERS[x.tier], on = x.sub === sub; return `<button type="button" class="r-four-row ${on ? 'me' : ''}" data-r="sub-set" data-v="${x.sub}" aria-pressed="${on}" style="--c:${ti.color}">
    <span class="r-four-rank">#${x.rank}</span><b>${x.code}</b><em>${esc(L.rarity.combos[x.sub][0])}</em><span class="r-four-tier" style="background:${ti.color}">${L.rarity.tiers[x.tier]}</span>${on ? `<i class="r-me">${t('mineTag')}</i>` : ''}</button>`; }).join('');
  return `<section class="r-result">
    <div class="card r-hero" style="--c:${tier.color}">
      <div class="r-hero-top">
        <div class="r-rank"><small>${t('rankOver')}</small><strong><i>#</i>${info.rank}</strong><span class="r-tier-badge" style="background:${tier.color}">${L.rarity.tiers[info.tier]}</span></div>
        <div class="r-code"><small>${t('myCodeTitle')}</small><b class="type-display">${info.code}</b><strong>${esc(combo[0])}</strong></div>
      </div>
      <p class="r-line">${esc(combo[1])}</p>
      <p class="r-base-note"><img src="${A}vibe/${p.type}-s.webp" alt="" width="34" height="34"><span>${letters(p.type)} · ${esc(typeName(p.type))}</span><em>+</em><span>${esc(tr[sub[0]][0])} · ${esc(tr[sub[1]][0])}</span></p>
      <h3 class="mini">${t('toggleTitle')}</h3>
      <p class="muted r-hint">${t('toggleHint')}</p>
      ${axisSeg(0, 'A', 'O', sub)}<p class="r-desc">${esc(tr[sub[0]][1])}</p>
      ${axisSeg(1, 'H', 'C', sub)}<p class="r-desc">${esc(tr[sub[1]][1])}</p>
      ${pending ? `<div class="r-pending"><p><b>${t('previewNote')}</b></p><div class="button-row"><button type="button" class="primary-button small-button" data-r="save">${t('saveSub')}</button>${saved ? `<button type="button" class="secondary-button small-button" data-r="cancel-manual">${t('cancel')}</button>` : ''}</div></div>` : ''}
      <div class="button-row r-actions"><button type="button" class="secondary-button small-button" data-r="retake">${t('retake')}</button><button type="button" class="secondary-button small-button" data-r="edit-base">${t('introChangeBase')}</button><button type="button" class="primary-button small-button" data-r="share">${t('share64')}</button></div>
    </div>
    <div class="card r-four">
      <h2>${t('fourTitle', { mbti: letters(p.type) })}</h2>
      <p class="muted">${t('fourLead')}</p>
      <div class="r-four-list">${four}</div>
    </div>
  </section>`;
}

// ---------------------------------------------------------------- the ladder
/** Width follows an hourglass: wide at rank 1, narrowest around the middle (rank ~19), widest at 64. */
const hourglass = rank => (58 + 40 * Math.min(1, Math.abs(rank - 19) / 45)).toFixed(1);

function ladderRow(x, mine) {
  const ti = TIERS[x.tier], on = x.code === mine;
  return `<div class="r-row ${on ? 'me' : ''}" role="listitem" ${on ? 'aria-current="true"' : ''} style="--c:${ti.color};--w:${hourglass(x.rank)}%">
    <span class="r-n">${x.rank}</span><b>${x.code}</b><em>${esc(L.rarity.combos[x.sub][0])}</em>${on ? `<i class="r-me">${t('mineTag')}</i>` : ''}</div>`;
}

function rankingSection() {
  const p = state.profile, mine = p.type && isValidSub(st.sub || savedSub()) ? code64(p.type, curSub()) : '';
  const blocks = st.filter === 'mine' && p.type
    ? `<div class="r-tier-block" style="--c:#141953"><header class="r-tier-head"><i></i><b>${t('fourTitle', { mbti: letters(p.type) })}</b></header><div class="r-tier-rows" role="list">${fourOf(p.type).map(x => ladderRow(x, mine)).join('')}</div></div>`
    : TIERS.map((ti, i) => `<div class="r-tier-block" style="--c:${ti.color}">
        <header class="r-tier-head"><i aria-hidden="true"></i><b>${L.rarity.tiers[i]}</b><span>${t('tierRange', { a: ti.from, b: ti.to })}</span></header>
        <div class="r-tier-rows" role="list">${RANK.filter(x => x.tier === i).map(x => ladderRow(x, mine)).join('')}</div></div>`).join('');
  return `<section class="report-section r-ladder-section">
    <h2>${t('rankTitle')}</h2>
    <div class="seg r-filter">
      <button type="button" data-r="filter" data-v="all" aria-pressed="${st.filter !== 'mine'}">${t('filterAll')}</button>
      <button type="button" data-r="filter" data-v="mine" aria-pressed="${st.filter === 'mine'}" ${p.type ? '' : 'disabled'}>${t('filterMine')}</button>
    </div>
    <div class="r-ladder">${blocks}</div>
    <p class="fine-print">${t('rankNote')}</p>
    <details class="why r-how"><summary>${t('howTitle')}</summary><ul>${t('howBody').map(x => `<li>${x}</li>`).join('')}</ul></details>
  </section>`;
}

function page() {
  const body = st.step === 'base' ? baseStep() : st.step === 'quiz' ? quizStep() : st.step === 'intro' ? introStep() : resultStep();
  return `<section class="subpage rarity">
    <nav class="breadcrumb"><a href="#me">${t('navMe')}</a><span>›</span><span>${t('rarityTitle')}</span></nav>
    <p class="eyebrow">TODAYLUCK · 64 TYPES</p>
    <h1 class="subpage-title">${t('rarityTitle')}</h1>
    <p class="subpage-lead">${t('rarityLead')}</p>
    ${body}
    ${st.step === 'quiz' ? '' : rankingSection()}
  </section>`;
}

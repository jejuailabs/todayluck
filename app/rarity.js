// The 64-type detail measurement and the rarity ladder. Route: #rarity
// steps: base (pick the 16 vibe) → quiz (6 two-way taps) → result (my 64 type + the full ladder).
import { t, L, lang, typeName } from './i18n.js';
import { state, setProfile } from './store.js';
import { TYPE_IDS, TYPES, TYPE_COLOR, letters, axesFromType } from './engine.js';
import { RANK, TIERS, isValidSub, code64, rarityInfo, fourOf, score64 } from './types64.js';
import { detailOf, isTypeCode, fillText } from './detail64.js';

const A = 'daily-play/assets/';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let st = null, root = null, opts = null, dlg = null, dlgLast = '';
const D = () => L.rarity.detail;

const savedSub = () => isValidSub(state.profile.sub) ? state.profile.sub : '';
/** The 64-type code whose detail modal is open right now (empty when closed). */
export const currentType = () => (st?.open && isTypeCode(st.open) ? st.open : '');

/** Start the page fresh from the saved profile. Called on every route entry. */
export function enter() {
  const p = state.profile, sub = savedSub();
  const q = new URLSearchParams(location.search).get('type') || '';
  st = { step: !p.type ? 'base' : sub ? 'result' : 'intro', qIdx: 0, answers: [], sub: sub || '', filter: 'all', manual: false, pick: p.type || '', open: isTypeCode(q) ? q : '' };
}

export function play(el, o = {}) {
  root = el; opts = o;
  if (!st) enter();
  if (!state.profile.type && st.step !== 'base') st.step = 'base';
  root.addEventListener('click', onClick);
  draw();
  if (st.open) openModal(st.open);
  return { dispose: () => { if (root) root.removeEventListener('click', onClick); root = null; hideDialog(); } };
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
    case 'open': return openModal(v);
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
  const four = fourOf(p.type).map(x => { const ti = TIERS[x.tier], on = x.sub === sub; return `<button type="button" class="r-four-row ${on ? 'me' : ''}" data-r="open" data-v="${x.code}" aria-haspopup="dialog" ${on ? 'aria-current="true"' : ''} style="--c:${ti.color}">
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
      <div class="button-row r-actions"><button type="button" class="secondary-button small-button" data-r="open" data-v="${info.code}" aria-haspopup="dialog">${esc(D().ui.openMine)}</button><button type="button" class="secondary-button small-button" data-r="retake">${t('retake')}</button><button type="button" class="secondary-button small-button" data-r="edit-base">${t('introChangeBase')}</button><button type="button" class="primary-button small-button" data-r="share">${t('share64')}</button></div>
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
  const ti = TIERS[x.tier], on = x.code === mine, ui = D().ui;
  return `<button type="button" class="r-row ${on ? 'me' : ''}" data-r="open" data-v="${x.code}" aria-haspopup="dialog" ${on ? 'aria-current="true"' : ''} style="--c:${ti.color};--w:${hourglass(x.rank)}%" aria-label="${x.code} ${esc(L.rarity.combos[x.sub][0])} · ${esc(t('rankOf64', { n: x.rank }))} ${esc(L.rarity.tiers[x.tier])} · ${esc(ui.open)}">
    <span class="r-n">${x.rank}</span><b>${x.code}</b><em>${esc(L.rarity.combos[x.sub][0])}</em>${on ? `<i class="r-me">${t('mineTag')}</i>` : ''}</button>`;
}

function rankingSection() {
  const p = state.profile, mine = p.type && isValidSub(st.sub || savedSub()) ? code64(p.type, curSub()) : '';
  const blocks = st.filter === 'mine' && p.type
    ? `<div class="r-tier-block" style="--c:#141953"><header class="r-tier-head"><i></i><b>${t('fourTitle', { mbti: letters(p.type) })}</b></header><div class="r-tier-rows" role="group" aria-label="${esc(t('fourTitle', { mbti: letters(p.type) }))}">${fourOf(p.type).map(x => ladderRow(x, mine)).join('')}</div></div>`
    : TIERS.map((ti, i) => `<div class="r-tier-block" style="--c:${ti.color}">
        <header class="r-tier-head"><i aria-hidden="true"></i><b>${L.rarity.tiers[i]}</b><span>${t('tierRange', { a: ti.from, b: ti.to })}</span></header>
        <div class="r-tier-rows" role="group" aria-label="${esc(L.rarity.tiers[i])}">${RANK.filter(x => x.tier === i).map(x => ladderRow(x, mine)).join('')}</div></div>`).join('');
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

// ---------------------------------------------------------------- 64-type detail modal
/** Shareable address of one type: /?l=ko&type=INFJ-A-C#rarity */
const shareUrl = code => `${location.origin}/?l=${lang}&type=${code}#rarity`;

function syncUrl(code) {
  if (typeof history === 'undefined') return;
  const u = new URL(location.href);
  if (code) { u.searchParams.set('l', lang); u.searchParams.set('type', code); }
  else u.searchParams.delete('type');
  history.replaceState(history.state, '', u);
}

function ensureDialog() {
  if (dlg && dlg.isConnected) return dlg;
  dlg = document.createElement('dialog');
  dlg.className = 'r-modal'; dlg.id = 'rarityModal';
  dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'rarityModalTitle');
  dlg.addEventListener('click', onDialogClick);
  dlg.addEventListener('cancel', e => { e.preventDefault(); closeModal(); });
  document.body.append(dlg);
  return dlg;
}

function compareHtml(info) {
  const ui = D().ui, p = state.profile, mySub = savedSub();
  const mine = p.type && mySub ? rarityInfo(p.type, mySub) : null;
  if (!mine) return `<p class="muted">${esc(ui.compareNone)}</p><div class="button-row"><button type="button" class="secondary-button small-button" data-rm="measure">${esc(ui.compareCta)}</button></div>`;
  if (mine.code === info.code) return `<p class="r-compare-self">${esc(ui.compareSelf)}</p>`;
  const sameBase = mine.mbti === info.mbti;
  const diff = mine.rank - info.rank;
  const rankLine = diff > 0 ? fillText(ui.compareRankRarer, { d: diff }) : diff < 0 ? fillText(ui.compareRankCommon, { d: -diff }) : '';
  const subLine = mine.sub === info.sub ? fillText(ui.compareSubSame, { sub: L.rarity.combos[info.sub][0] }) : fillText(ui.compareSubDiff, { mine: L.rarity.combos[mine.sub][0], this: L.rarity.combos[info.sub][0] });
  const canApply = sameBase && mine.sub !== info.sub;
  return `<div class="r-compare-grid">
      <div class="r-compare-card" style="--c:${TIERS[mine.tier].color}"><small>${esc(ui.compareMine)}</small><b>${mine.code}</b><em>#${mine.rank} · ${esc(L.rarity.combos[mine.sub][0])}</em></div>
      <div class="r-compare-card" style="--c:${info.tierColor}"><small>${esc(ui.compareThis)}</small><b>${info.code}</b><em>#${info.rank} · ${esc(info.nick)}</em></div>
    </div>
    <ul class="r-compare-lines">
      <li>${esc(fillText(sameBase ? ui.compareSameBase : ui.compareOtherBase, { mbti: info.mbti }))}</li>
      <li>${esc(subLine)}</li>
      ${rankLine ? `<li>${esc(rankLine)}</li>` : ''}
    </ul>
    ${canApply ? `<div class="button-row"><button type="button" class="secondary-button small-button" data-rm="apply" data-code="${info.code}">${esc(ui.apply)}</button></div>` : ''}`;
}

function modalHtml(info) {
  const ui = D().ui;
  const matchHtml = info.matches.map(code => {
    const m = detailOf(code, L.rarity); if (!m) return '';
    return `<button type="button" class="r-match" data-rm="go" data-code="${code}" style="--c:${m.tierColor}">
      <span class="r-match-rank">#${m.rank}</span><b>${code}</b><em>${esc(m.nick)}</em><span class="r-match-base">${esc(m.mbti)} · ${esc(typeName(m.id))}</span></button>`;
  }).join('');
  const faq = info.faqs.map(([q, a]) => `<details class="r-m-faq-q"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  return `<div class="r-modal-card" style="--c:${info.tierColor}">
    <header class="r-modal-head">
      <button type="button" class="icon-button r-modal-close" data-rm="close" aria-label="${esc(ui.close)}">×</button>
      <div class="r-modal-top"><span class="r-modal-rank"><i>#</i>${info.rank}</span><span class="r-tier-badge" style="background:${info.tierColor}">${esc(info.tierName)}</span><small>${esc(ui.rankLabel)}</small></div>
      <div class="r-modal-id">
        <img src="${A}vibe/${info.id}.webp" alt="" width="68" height="68">
        <div><b class="type-display" id="rarityModalTitle">${info.code}</b><strong>${esc(info.nick)}</strong><span>${info.mbti} · ${esc(typeName(info.id))}</span></div>
      </div>
    </header>
    <div class="r-modal-body" tabindex="-1">
      <section class="r-m-sec"><h3>${esc(ui.aboutTitle)}</h3><p>${esc(info.about)}</p></section>
      <section class="r-m-sec"><h3>${esc(ui.strengthTitle)}</h3><ul class="r-m-list">${info.strengths.map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>
      <section class="r-m-sec r-m-caution"><h3>${esc(ui.cautionTitle)}</h3><p>${esc(info.caution)}</p></section>
      <div class="r-m-two">
        <section class="r-m-sec"><h3>${esc(ui.workTitle)}</h3><p>${esc(info.work)}</p></section>
        <section class="r-m-sec"><h3>${esc(ui.loveTitle)}</h3><p>${esc(info.love)}</p></section>
      </div>
      <section class="r-m-sec"><h3>${esc(ui.matchTitle)}</h3><p class="r-m-hint">${esc(ui.matchHint)}</p><div class="r-match-list">${matchHtml}</div></section>
      <section class="r-m-sec r-m-compare"><h3>${esc(ui.compareTitle)}</h3>${compareHtml(info)}</section>
      <section class="r-m-sec"><h3>${esc(ui.faqTitle)}</h3><div class="r-m-faq">${faq}</div></section>
      <p class="fine-print">${esc(ui.note)}</p>
    </div>
    <footer class="r-modal-foot">
      <button type="button" class="secondary-button small-button" data-rm="copy">${esc(ui.copyLink)}</button>
      <button type="button" class="primary-button small-button" data-rm="share">${esc(ui.share)}</button>
    </footer>
  </div>`;
}

function openModal(code) {
  const info = detailOf(code, L.rarity); if (!info || !st) return;
  const d = ensureDialog();
  st.open = code; dlgLast = code;
  d.innerHTML = modalHtml(info);
  if (!d.open) d.showModal();
  const bodyEl = d.querySelector('.r-modal-body');
  if (bodyEl) { bodyEl.scrollTop = 0; bodyEl.focus({ preventScroll: true }); }
  document.documentElement.classList.add('r-modal-open');
  syncUrl(code);
  opts?.onType?.(code);
}

function closeModal() {
  const was = dlgLast || st?.open;
  if (dlg?.open) dlg.close();
  if (st) st.open = '';
  dlgLast = '';
  document.documentElement.classList.remove('r-modal-open');
  if (was) { syncUrl(''); opts?.onType?.(''); }
}

/** Close the dialog when re-mounting or leaving the route. st.open stays, so a language switch reopens it. */
function hideDialog() {
  if (dlg?.open) dlg.close();
  dlgLast = '';
  document.documentElement.classList.remove('r-modal-open');
  syncUrl('');
}

async function copyLink(code) {
  const url = shareUrl(code);
  try { await navigator.clipboard.writeText(url); opts?.toast?.(D().ui.copied); return; } catch {}
  try {
    const ta = document.createElement('textarea'); ta.value = url; ta.setAttribute('readonly', ''); Object.assign(ta.style, { position: 'fixed', opacity: '0' });
    document.body.append(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove();
    opts?.toast?.(ok ? D().ui.copied : D().ui.copyFail);
  } catch { opts?.toast?.(D().ui.copyFail); }
}

function shareLink(code) {
  const info = detailOf(code, L.rarity); if (!info) return;
  const text = fillText(D().ui.shareText, { code: info.code, nick: info.nick, rank: info.rank, tier: info.tierName });
  opts?.share?.(text, shareUrl(code));
}

function onDialogClick(e) {
  if (e.target === dlg) return closeModal();
  const b = e.target.closest?.('[data-rm]'); if (!b) return;
  const code = b.dataset.code || '';
  switch (b.dataset.rm) {
    case 'close': return closeModal();
    case 'go': { if (code && detailOf(code, L.rarity)) { openModal(code); dlg?.querySelector('.r-modal-body')?.scrollTo?.(0, 0); } return; }
    case 'apply': {
      const parts = code.split('-'), sub = (parts[1] || '') + (parts[2] || '');
      if (!isValidSub(sub)) return;
      closeModal(); setProfile({ sub }); st.sub = sub; st.manual = false; opts?.toast?.(t('savedSub')); return draw();
    }
    case 'measure': {
      closeModal(); st.step = state.profile.type ? 'intro' : 'base'; st.manual = false; return draw(true);
    }
    case 'copy': return copyLink(code || currentType());
    case 'share': return shareLink(code || currentType());
  }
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

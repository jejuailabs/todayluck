// 나의 연애 온도 — 20 questions on 4 axes → a temperature (°C), one of 8 love styles,
// a 1080×1920 share card and the love scholar's match / clash notes. Routes: #love, #love/result, #love/type/<id>
import { t, L, lang, typeName } from './i18n.js';
import { letters, pillars, stemElement, ELEMENTS } from './engine.js';
import { state, today, setLove } from './store.js';
import { isValidSub, rarityInfo } from './types64.js';
import { FONT, BRAND, wrap, load } from './media.js';
import { esc, arrow } from './views.js';

// ---------------------------------------------------------------- scoring data (language-independent)
/** Order of the 4 axes for every question: 5 rounds of [표현 속도, 애착·거리감, 갈등 해결, 설렘 포인트]. */
export const LOVE_AXES = ['pace', 'closeness', 'conflict', 'spark'];
export const LOVE_TYPE_IDS = ['flame', 'ondol', 'dawn', 'breeze', 'pushpull', 'tsundere', 'anchor', 'spark'];
/** Each axis's high/low ends (bits at 50%): [pace, closeness, conflict, spark] → type id. Index = b0b1b2b3. */
export const LOVE_CODE = ['dawn', 'breeze', 'dawn', 'pushpull', 'ondol', 'tsundere', 'ondol', 'tsundere', 'breeze', 'spark', 'pushpull', 'spark', 'anchor', 'flame', 'anchor', 'flame'];
/** Typical profile of each style (0–100 on the 4 axes), used for the style page's representative temperature. */
export const LOVE_PROFILE = {
  flame: [95, 72, 88, 88], ondol: [28, 85, 55, 22], dawn: [20, 55, 28, 35], breeze: [55, 28, 45, 68],
  pushpull: [42, 32, 72, 62], tsundere: [33, 82, 42, 55], anchor: [58, 92, 90, 28], spark: [80, 42, 52, 96],
};
export const LOVE_COLOR = { flame: '#ff5a45', ondol: '#ff9d4d', dawn: '#5a5fd8', breeze: '#ff7ba8', pushpull: '#b566d8', tsundere: '#ff6b91', anchor: '#2f7fd8', spark: '#ffb02e' };
/** Perfect matches (an 8-cycle) and opposites (another 8-cycle). Keys are `${a}-${b}` in this exact order. */
export const BEST_PAIRS = [['flame', 'ondol'], ['ondol', 'dawn'], ['dawn', 'breeze'], ['breeze', 'spark'], ['spark', 'pushpull'], ['pushpull', 'tsundere'], ['tsundere', 'anchor'], ['anchor', 'flame']];
export const CLASH_PAIRS = [['flame', 'pushpull'], ['pushpull', 'ondol'], ['ondol', 'spark'], ['spark', 'tsundere'], ['tsundere', 'breeze'], ['breeze', 'anchor'], ['anchor', 'dawn'], ['dawn', 'flame']];

export const Q_COUNT = 20;
const AXIS_OF = i => i % 4;
/** Question display order: low→high is kept in the locale arrays, and the screen shuffles the 4 options. */
export const displayOrder = i => [0, 1, 2, 3].map(k => (i * 3 + [1, 3, 0, 2][k]) % 4);
const tempOf = avg => Math.round((34 + avg / 100 * 7.5) * 10) / 10;
export const tempText = v => (Math.round(v * 10) / 10).toFixed(1);

/** answers: 20 original option indexes (0–3, low→high). Returns { type, temp, axes }. */
export function scoreLove(answers) {
  const sums = [0, 0, 0, 0];
  answers.forEach((opt, i) => { const v = Number(opt); sums[AXIS_OF(i)] += v >= 0 && v <= 3 ? v : 0; });
  const axes = sums.map(s => Math.round(s / 15 * 100));
  const avg = axes.reduce((a, b) => a + b, 0) / 4;
  const code = axes.reduce((n, v, i) => n | (v >= 50 ? 1 << (3 - i) : 0), 0);
  return { type: LOVE_CODE[code], temp: tempOf(avg), axes };
}
export const repTemp = id => tempOf(LOVE_PROFILE[id].reduce((a, b) => a + b, 0) / 4);
export const savedLove = () => { const r = state.love; return r && Object.hasOwn(LOVE_PROFILE, r.type) && Array.isArray(r.axes) && r.axes.length === 4 && Number.isFinite(r.temp) ? r : null; };
const partners = (pairs, id) => pairs.filter(([a, b]) => a === id || b === id).map(([a, b]) => ({ id: a === id ? b : a, key: `${a}-${b}` }));
const pairOf = (pairs, a, b) => pairs.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
/** "NOVA · 깊은 새벽 (INFJ-A-C · 조용한 승부사)" — whatever MBTI / 64-type result is already saved. */
/** Birth-day element (오행) from saved profile birthday, or null when unset. */
const EL_HANJA = ['木', '火', '土', '金', '水'];
const EL_TONE = {
  wood: '성장하고 먼저 손을 뻗는',
  fire: '뜨겁고 솔직하게 표현하는',
  earth: '묵직하고 오래 지켜주는',
  metal: '선명하고 기준이 분명한',
  water: '깊고 유연하게 스며드는',
};
function elementInfo() {
  const p = state.profile; if (!p?.birth) return null;
  try {
    const idx = stemElement(pillars(p.birth, p.time || '', p.zone || 'Asia/Seoul').day[0]);
    const key = ELEMENTS[idx];
    return { idx, key, hanja: EL_HANJA[idx], label: L.elements?.[key] || key, tone: EL_TONE[key] || '' };
  } catch { return null; }
}
function fusionLine(r) {
  const p = state.profile, el = elementInfo(), ty = L.love.types[r.type];
  if (!el && !p.type) return '';
  const bits = [];
  if (p.type) bits.push(letters(p.type));
  if (el) bits.push(`${el.label}(${el.hanja}) 기운`);
  const head = bits.join(' · ');
  if (el && p.type) return `평소엔 ${el.tone} ${head}인데, 연애에선 <b>${ty.name}(${tempText(r.temp)}°C)</b>으로 드러나는 스타일이에요.`;
  if (el) return `${el.tone} ${el.label}(${el.hanja}) 기운이 연애에선 <b>${ty.name}(${tempText(r.temp)}°C)</b>으로 나타나요.`;
  return `${head} 성향이 연애에선 <b>${ty.name}(${tempText(r.temp)}°C)</b>으로 드러나는 스타일이에요.`;
}
export function mbtiText() {
  const p = state.profile; if (!p.type) return '';
  const base = `${letters(p.type)} · ${typeName(p.type)}`;
  const r = isValidSub(p.sub) ? rarityInfo(p.type, p.sub) : null;
  return r ? `${r.code} · ${L.rarity.combos[p.sub][0]} (${base})` : base;
}

// ---------------------------------------------------------------- page state & mount
let st = null, root = null, opts = null;
/** Called by the router on every hash change into a love route. */
export function enter(route) {
  const saved = savedLove();
  st = { route, mode: route.startsWith('love/type/') ? 'type' : saved ? 'result' : 'intro', typeId: route.startsWith('love/type/') ? route.split('/')[2] : '', i: 0, answers: [] };
}
export function play(el, route, o = {}) {
  root = el; opts = o; if (!st) enter(route);
  root.addEventListener('click', onClick);
  draw();
  return { dispose() { root?.removeEventListener('click', onClick); root = null; } };
}
function draw(top) {
  if (!root) return;
  root.innerHTML = page();
  if (top) scrollTo({ top: 0, behavior: 'instant' });
  const q = root.querySelector('.love-question'); if (q && st.mode === 'quiz') q.focus({ preventScroll: true });
}
function onClick(e) {
  const b = e.target.closest('[data-love]'); if (!b || !root?.contains(b)) return;
  const act = b.dataset.love;
  if (act === 'start' || act === 'retake') { st.mode = 'quiz'; st.i = 0; st.answers = []; return draw(true); }
  if (act === 'opt') return answer(+b.dataset.v);
  if (act === 'back') { if (st.i > 0) { st.i--; return draw(); } st.mode = 'intro'; return draw(true); }
  if (act === 'image') return saveImage(b);
  if (act === 'share') return shareResult();
}
function answer(orig) {
  if (st.mode !== 'quiz' || st.lock) return;
  if (!(orig >= 0 && orig <= 3)) return;
  st.answers[st.i] = orig;
  if (st.i < Q_COUNT - 1) { st.i++; return draw(); }
  const r = scoreLove(st.answers);
  setLove({ ...r, answers: [...st.answers], date: today(), v: 1, at: Date.now() });
  st.mode = 'result';
  if (opts?.go) opts.go('love/result'); else draw(true);
}
function shareResult() {
  const r = savedLove(); if (!r) return;
  const ty = L.love.types[r.type], text = t('loveShareText', { temp: tempText(r.temp), type: ty.name });
  const url = `${location.origin}/?l=${lang}#love/type/${r.type}`;
  opts?.share?.(text, url);
}
async function saveImage(btn) {
  const r = savedLove(); if (!r || btn.disabled) return;
  const line = root?.querySelector('.love-export-status');
  btn.disabled = true; if (line) line.textContent = t('loveSharing');
  try {
    const blob = await loveCardBlob(r);
    if (!blob) throw new Error('empty card');
    opts?.made?.(blob, `TODAYLUCK_love_${r.type}_${r.date.replaceAll('-', '')}.png`, t('loveImageTitle'));
    if (line) line.textContent = '';
  } catch (err) { console.warn('love image', err); if (line) line.textContent = t('retry'); }
  finally { btn.disabled = false; }
}

// ---------------------------------------------------------------- small pieces
const qAt = i => L.love.q[i];
function typeTile(id) {
  const ty = L.love.types[id];
  return `<a class="love-type-tile" href="#love/type/${id}" style="--lt:${LOVE_COLOR[id]}">
    <span class="love-type-emoji" aria-hidden="true">${ty.emoji}</span>
    <b>${esc(ty.name)}</b>
    <small>${esc(t('loveTypeAvg', { temp: tempText(repTemp(id)) }))}</small>
    <em>${esc(ty.tagline)}</em>
  </a>`;
}
function axisRows(axes) {
  return `<ul class="love-bars">${L.love.axes.map((ax, i) => { const v = Math.max(0, Math.min(100, Math.round(Number(axes[i]) || 0))); return `<li class="love-bar-row">
      <div class="love-bar-head"><b>${esc(ax.name)}</b><span class="love-bar-ends"><em>${esc(ax.low)}</em><i>${v}</i><em>${esc(ax.high)}</em></span></div>
      <div class="love-bar-track" role="img" aria-label="${esc(ax.name)} ${v}%"><i style="width:${v}%"></i><b style="left:${v}%"></b></div>
    </li>`; }).join('')}</ul>`;
}
const keywordChips = list => `<ul class="love-keywords">${list.map(k => `<li>#${esc(k)}</li>`).join('')}</ul>`;

/** The share card shown on the result page (and mirrored to 1080×1920 by loveCardBlob). */
function shareCard(r) {
  const ty = L.love.types[r.type], p = state.profile;
  return `<article class="love-card" style="--lt:${LOVE_COLOR[r.type]}" data-type="${esc(r.type)}">
    <header class="love-card-head"><span class="love-card-brand">TODAYLUCK</span><span class="love-card-date">${esc(String(r.date || today()).replaceAll('-', '.'))}</span></header>
    <p class="love-card-kicker">${esc(t('loveCardKicker'))}</p>
    <p class="love-temp-label">${esc(t('loveTempLabel'))}</p>
    <p class="love-temp"><strong>${tempText(r.temp)}</strong><span>°C</span></p>
    <div class="love-thermo" role="img" aria-label="${esc(t('loveTempLabel'))} ${tempText(r.temp)}°C"><i style="width:${Math.max(0, Math.min(100, (r.temp - 34) / 7.5 * 100))}%"></i></div>
    <div class="love-thermo-scale"><span>34.0°C</span><span>41.5°C</span></div>
    <h2 class="love-type-name"><span aria-hidden="true">${ty.emoji}</span> ${esc(ty.name)}</h2>
    <p class="love-tagline">${esc(ty.tagline)}</p>
    ${keywordChips(ty.keywords)}
    <div class="love-card-axes"><p class="love-card-label">${esc(t('loveAxesLabel'))}</p>${axisRows(r.axes)}</div>
    <footer class="love-card-foot">
      ${(() => {
        const el = elementInfo(), fl = fusionLine(r);
        const badges = [];
        if (p.type) badges.push(`<span class="lf-badge mbti">${esc(mbtiText())}</span>`);
        if (el) badges.push(`<span class="lf-badge el"><img src="daily-play/assets/element/${el.key}.webp" alt="" width="20" height="20">${esc(el.label)}(${el.hanja})</span>`);
        return (badges.length ? `<div class="love-fusion-badges">${badges.join('')}</div>` : '')
          + (fl ? `<p class="love-fusion-line">${fl}</p>` : `<p class="love-card-mbti">${esc(t('loveMbtiNone'))}</p>`);
      })()}
      ${(!p.type || !p.birth) ? `<div class="love-fusion-cta">${!p.type ? `<a href="#quiz">MBTI 추가 +</a>` : ''}${!p.birth ? `<a href="#start">오행(생일) 추가 +</a>` : ''}</div>` : ''}
      <p class="love-card-best"><b>${esc(t('loveBestTitle'))}</b> ${partners(BEST_PAIRS, r.type).map(x => esc(L.love.types[x.id].name)).join(' · ')}</p>
      <p class="love-card-url love-brand-foot"><img src="daily-play/assets/charm/tl-seal.webp" alt="" width="18" height="18"> TODAYLUCK · https://todayluck.kr/#love</p>
    </footer>
  </article>`;
}

// ---------------------------------------------------------------- pages
function introPage() {
  return `<section class="subpage love-page love-intro-page">
    <nav class="breadcrumb"><a href="#home">${t('navHome')}</a><span>›</span><span>${t('loveTitle')}</span></nav>
    <p class="eyebrow">${esc(t('loveKicker'))}</p>
    <h1 class="subpage-title">${t('loveTitle')}</h1>
    <p class="subpage-lead">${esc(t('loveLead'))}</p>
    <div class="card love-intro-hero">
      <div class="love-intro-art" aria-hidden="true"><span class="love-intro-heart">♥</span><span class="love-intro-temp">38.4<small>°C</small></span><span class="love-intro-spark">✦</span></div>
      <div class="love-intro-copy">
        <p class="love-intro-kicker">${esc(t('loveHomeKicker'))}</p>
        <ul class="love-axis-chips">${L.love.axes.map(ax => `<li><b>${esc(ax.name)}</b><span>${esc(ax.low)} <i aria-hidden="true">↔</i> ${esc(ax.high)}</span></li>`).join('')}</ul>
        <button type="button" class="primary-button love-start-btn" data-love="start">${t('loveStart')} ${arrow}</button>
      </div>
    </div>
    <section class="report-section">
      <h2>${t('loveTypesTitle')}</h2><p class="muted">${t('loveTypesLead')}</p>
      <div class="love-type-grid">${LOVE_TYPE_IDS.map(typeTile).join('')}</div>
    </section>
    <details class="why love-how"><summary>${t('loveHowTitle')}</summary><ul>${t('loveHowBody').map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>
    <p class="fine-print">${esc(t('loveNote'))}</p>
  </section>`;
}

function quizPage() {
  const q = qAt(st.i), perm = displayOrder(st.i), picked = st.answers[st.i], pct = Math.max(5, Math.round(st.i / Q_COUNT * 100));
  return `<section class="subpage love-page love-quiz-page">
    <nav class="breadcrumb"><a href="#home">${t('navHome')}</a><span>›</span><a href="#love">${t('loveBreadcrumb')}</a></nav>
    <div class="love-quiz">
      <div class="love-quiz-top"><p class="eyebrow">${esc(t('loveKicker'))}</p><p class="love-quiz-count">${esc(t('loveProgress', { i: st.i + 1, n: Q_COUNT }))}</p></div>
      <div class="progress love-progress" role="progressbar" aria-label="${esc(t('loveProgress', { i: st.i + 1, n: Q_COUNT }))}" aria-valuemin="1" aria-valuemax="${Q_COUNT}" aria-valuenow="${st.i + 1}"><i style="width:${pct}%"></i></div>
      <p class="muted love-hint">${esc(t('loveHint'))}</p>
      <h2 class="statement love-question" tabindex="-1">${esc(q[0])}</h2>
      <div class="love-options">${perm.map(orig => `<button type="button" class="love-option" data-love="opt" data-v="${orig}" aria-pressed="${picked === orig}"><span>${esc(q[1][orig])}</span><i aria-hidden="true">›</i></button>`).join('')}</div>
      <div class="love-quiz-nav">${st.i > 0 ? `<button type="button" class="text-link" data-love="back">← ${esc(t('loveBack'))}</button>` : `<a class="text-link" href="#love">← ${esc(t('loveBreadcrumb'))}</a>`}</div>
    </div>
  </section>`;
}

function resultPage() {
  const r = savedLove();
  if (!r) return introPage();
  const ty = L.love.types[r.type], p = state.profile;
  const best = partners(BEST_PAIRS, r.type), clash = partners(CLASH_PAIRS, r.type);
  const pairCard = (x, kind) => {
    const o = L.love.types[x.id], txt = kind === 'best' ? L.love.best[x.key] : L.love.clash[x.key];
    return `<article class="love-pair ${kind}" style="--lt:${LOVE_COLOR[x.id]}">
      <a class="love-pair-head" href="#love/type/${x.id}"><span class="love-pair-emoji" aria-hidden="true">${o.emoji}</span><div><b>${esc(o.name)}</b><small>${esc(t('loveTypeAvg', { temp: tempText(repTemp(x.id)) }))}</small></div><em aria-hidden="true">›</em></a>
      <p class="love-pair-text">${esc(kind === 'best' ? txt : txt[0])}</p>
      ${kind === 'clash' ? `<p class="love-advice"><b>${esc(t('loveAdvice'))}</b> ${esc(txt[1])}</p>` : ''}
      <a class="love-pair-link" href="#love/type/${x.id}">${esc(t('loveSeeType'))} ${arrow}</a>
    </article>`;
  };
  return `<section class="subpage love-page love-result-page">
    <nav class="breadcrumb"><a href="#home">${t('navHome')}</a><span>›</span><a href="#love">${t('loveBreadcrumb')}</a><span>›</span><span>${t('loveCardKicker')}</span></nav>
    <p class="eyebrow">${esc(t('loveKicker'))}</p>
    <h1 class="subpage-title">${t('loveCardKicker')}</h1>
    <div class="love-result-layout">
      <div class="love-result-main">
        ${shareCard(r)}
        <div class="button-row love-actions">
          <button type="button" class="primary-button small-button" data-love="image">${esc(t('loveSaveImage'))}</button>
          <button type="button" class="secondary-button small-button" data-love="share">${esc(t('loveShareLink'))}</button>
        </div>
        <p class="love-export-status" role="status"></p>
        <p class="love-result-secondary"><button type="button" class="text-link" data-love="retake">${esc(t('loveRetake'))} ↻</button></p>
      </div>
      <div class="love-result-side">
        <section class="card love-scholar" style="--lt:${LOVE_COLOR[r.type]}">
          <p class="eyebrow">LOVE SCHOLAR</p>
          <h2>${t('loveScholarTitle')}</h2>
          <p class="muted">${esc(t('loveScholarLead'))}</p>
          <blockquote class="love-scholar-quote">“${esc(ty.scholar)}”</blockquote>
          <p class="love-scholar-desc">${esc(ty.desc)}</p>
        </section>
        <section class="love-pair-section best">
          <header class="love-pair-title"><h2><span aria-hidden="true">💞</span> ${t('loveBestTitle')}</h2><p class="muted">${esc(t('loveBestLead'))}</p></header>
          <div class="love-pair-list">${best.map(x => pairCard(x, 'best')).join('')}</div>
        </section>
        <section class="love-pair-section clash">
          <header class="love-pair-title"><h2><span aria-hidden="true">⚡</span> ${t('loveClashTitle')}</h2><p class="muted">${esc(t('loveClashLead'))}</p></header>
          <div class="love-pair-list">${clash.map(x => pairCard(x, 'clash')).join('')}</div>
        </section>
        <section class="card love-mbti-box">
          <small>${esc(t('loveIndexKicker'))}</small>
          <p><b>${esc(t('loveIndexBadge', { temp: tempText(r.temp), type: ty.name }))}</b></p>
          ${p.type ? `<p class="love-mbti-line">♥ ${esc(t('loveMbtiLinked', { x: mbtiText() }))}</p><div class="button-row"><a class="secondary-button small-button" href="#me">${esc(t('navMe'))} ${arrow}</a><a class="secondary-button small-button" href="#love">${esc(t('loveTypesTitle'))} ${arrow}</a></div>` : `<p class="muted">${esc(t('loveMbtiNone'))}</p><div class="button-row"><a class="primary-button small-button" href="#quiz">${esc(t('loveMbtiGo'))} ${arrow}</a><a class="secondary-button small-button" href="#love">${esc(t('loveTypesTitle'))} ${arrow}</a></div>`}
        </section>
      </div>
    </div>
    <p class="fine-print">${esc(t('loveNote'))}</p>
  </section>`;
}

function typePage(id) {
  if (!Object.hasOwn(L.love.types, id)) return introPage();
  const ty = L.love.types[id], r = savedLove();
  let rel = '';
  if (r) {
    let kind, title, text, advice = '';
    if (r.type === id) { kind = 'same'; title = t('loveRelationSame'); text = t('loveRelationSameMsg'); }
    else if (pairOf(BEST_PAIRS, r.type, id)) { kind = 'best'; const [a, b] = pairOf(BEST_PAIRS, r.type, id); title = t('loveBestTitle'); text = L.love.best[`${a}-${b}`]; }
    else if (pairOf(CLASH_PAIRS, r.type, id)) { kind = 'clash'; const [a, b] = pairOf(CLASH_PAIRS, r.type, id); title = t('loveClashTitle'); text = L.love.clash[`${a}-${b}`][0]; advice = L.love.clash[`${a}-${b}`][1]; }
    else { kind = 'neutral'; title = t('loveRelationNeutral'); text = t('loveRelationNeutralMsg'); }
    const mine = L.love.types[r.type];
    rel = `<section class="card love-relation ${kind}" style="--lt:${LOVE_COLOR[id]}">
      <p class="love-relation-mine">${esc(t('loveMyResultLine', { temp: tempText(r.temp), type: mine.name }))}</p>
      <h2>${esc(title)}</h2>
      <p>${esc(text)}</p>
      ${advice ? `<p class="love-advice"><b>${esc(t('loveAdvice'))}</b> ${esc(advice)}</p>` : ''}
      <div class="button-row"><a class="primary-button small-button" href="#love/result">${esc(t('loveBackToResult'))} ${arrow}</a></div>
    </section>`;
  }
  const pairRow = (x, kind) => `<a class="love-pair-chip ${kind}" href="#love/type/${x.id}" style="--lt:${LOVE_COLOR[x.id]}"><span aria-hidden="true">${L.love.types[x.id].emoji}</span><b>${esc(L.love.types[x.id].name)}</b><em>${esc(kind === 'best' ? t('loveBestTitle') : t('loveClashTitle'))}</em></a>`;
  return `<section class="subpage love-page love-type-page">
    <nav class="breadcrumb"><a href="#home">${t('navHome')}</a><span>›</span><a href="#love">${t('loveBreadcrumb')}</a><span>›</span><span>${esc(ty.name)}</span></nav>
    <p class="eyebrow">${esc(t('loveKicker'))}</p>
    <article class="card love-type-card" style="--lt:${LOVE_COLOR[id]}">
      <div class="love-type-top">
        <span class="love-type-big-emoji" aria-hidden="true">${ty.emoji}</span>
        <div><p class="love-type-avg">${esc(t('loveTypeAvg', { temp: tempText(repTemp(id)) }))}</p><h1>${esc(ty.name)}</h1><p class="love-tagline">${esc(ty.tagline)}</p></div>
      </div>
      ${keywordChips(ty.keywords)}
      <h2 class="love-type-lead">${esc(t('loveTypeLead'))}</h2>
      <p class="love-type-desc">${esc(ty.desc)}</p>
      <blockquote class="love-scholar-quote">“${esc(ty.scholar)}”</blockquote>
      <p class="love-type-mine">${r ? `<a class="secondary-button small-button" href="#love/result">${esc(t('loveBackToResult'))} ${arrow}</a>` : `<a class="primary-button small-button" href="#love">${esc(t('loveGoTest'))} ${arrow}</a>`}</p>
    </article>
    ${rel}
    <section class="love-pair-section">
      <header class="love-pair-title"><h2>${esc(t('loveBestTitle'))} · ${esc(t('loveClashTitle'))}</h2><p class="muted">${esc(t('loveSeeType'))}</p></header>
      <div class="love-pair-chips">${partners(BEST_PAIRS, id).map(x => pairRow(x, 'best')).join('')}${partners(CLASH_PAIRS, id).map(x => pairRow(x, 'clash')).join('')}</div>
    </section>
    <section class="report-section"><h2>${t('loveTypesTitle')}</h2><div class="love-type-grid">${LOVE_TYPE_IDS.map(typeTile).join('')}</div></section>
    <p class="fine-print">${esc(t('loveNote'))}</p>
  </section>`;
}

function page() {
  const body = st.mode === 'quiz' ? quizPage() : st.mode === 'type' ? typePage(st.typeId) : st.mode === 'result' ? resultPage() : introPage();
  return body;
}

// ---------------------------------------------------------------- cards for other pages (#home, #me, #quiz/result, menu)
export function loveHomeCard() {
  return `<a class="card love-home-card" href="#love">
    <span class="love-home-glow" aria-hidden="true"></span>
    <span class="love-home-copy"><small class="love-home-kicker">${esc(t('loveHomeKicker'))}</small><b>${esc(t('loveTitle'))}</b><span class="love-home-desc">${esc(t('loveHomeDesc'))}</span><em class="love-home-cta">${esc(t('loveHomeCta'))} ${arrow}</em></span>
    <span class="love-home-art" aria-hidden="true"><i class="love-home-heart">♥</i><b class="love-home-temp">38.4<small>°C</small></b><span class="love-home-pill">${esc(t('loveCardKicker'))}</span></span>
  </a>`;
}
/** The love index badge on #me and #quiz/result: before measuring → CTA, after → temperature · style. */
export function loveIndexCard() {
  const r = savedLove();
  if (r) {
    const ty = L.love.types[r.type];
    return `<a class="card love-index measured" href="#love/result" style="--lt:${LOVE_COLOR[r.type]}">
      <span class="love-index-top"><small>${esc(t('loveIndexKicker'))}</small><i aria-hidden="true">♥</i></span>
      <span class="love-index-main"><strong>${tempText(r.temp)}<em>°C</em></strong><span><b>${ty.emoji} ${esc(ty.name)}</b><small>${esc(t('loveIndexBadge', { temp: tempText(r.temp), type: ty.name }))}</small></span></span>
      <span class="love-index-chips">${ty.keywords.map(k => `<i>#${esc(k)}</i>`).join('')}</span>
      <span class="love-index-cta-row">${esc(t('loveIndexOpen'))} ${arrow}</span>
    </a>`;
  }
  return `<a class="card love-index" href="#love">
    <span class="love-index-top"><small>${esc(t('loveIndexKicker'))}</small><i aria-hidden="true">♥</i></span>
    <b class="love-index-title">${esc(t('loveTitle'))}</b>
    <p>${esc(t('loveHomeDesc'))}</p>
    <span class="love-index-cta-row">${esc(t('loveIndexCta'))} ${arrow}</span>
  </a>`;
}

// ---------------------------------------------------------------- 1080×1920 share card image
function fitFont(x, text, max, weight, size, family = FONT) {
  let s = size;
  do { x.font = `${weight} ${s}px ${family}`; if (x.measureText(text).width <= max) break; s -= 2; } while (s > 18);
  return s;
}
export async function loveCardBlob(r) {
  const W = 1080, H = 1920, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d');
  const ty = L.love.types[r.type], ax = L.love.axes, color = LOVE_COLOR[r.type], p = state.profile;
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  // background
  const bg = x.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#fff7f3'); bg.addColorStop(.5, '#ffe7eb'); bg.addColorStop(1, '#ffc9d3');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = .4; x.fillStyle = '#ffb2c1'; x.beginPath(); x.arc(1000, 130, 230, 0, 7); x.fill(); x.fillStyle = '#ffd0a8'; x.beginPath(); x.arc(60, 1820, 280, 0, 7); x.fill(); x.restore();
  x.save(); x.globalAlpha = .35; x.fillStyle = '#ffffff'; x.font = `800 48px ${FONT}`; [['♥', 130, 240], ['♥', 900, 1690], ['✦', 210, 1760], ['♥', 960, 320]].forEach(([g, gx, gy]) => x.fillText(g, gx, gy)); x.restore();
  // white panel
  x.save(); x.shadowColor = '#a8324a30'; x.shadowBlur = 60; x.shadowOffsetY = 24; x.beginPath(); x.roundRect(64, 104, 952, 1712, 64); x.fillStyle = '#fffdfc'; x.fill(); x.restore();
  // header
  x.textAlign = 'left'; x.fillStyle = '#d6335c'; x.font = `900 40px ${BRAND}`; x.fillText('TODAYLUCK', 128, 196);
  x.textAlign = 'right'; x.fillStyle = '#a2747e'; x.font = `750 26px ${FONT}`; x.fillText(`${t('loveBreadcrumb')} · ${String(r.date || today()).replaceAll('-', '.')}`, 952, 194);
  x.strokeStyle = '#f0d3d9'; x.lineWidth = 3; x.beginPath(); x.moveTo(128, 228); x.lineTo(952, 228); x.stroke();
  // kicker + temperature
  x.textAlign = 'center'; x.fillStyle = '#b04763'; x.font = `850 30px ${FONT}`; x.fillText(t('loveCardKicker'), 540, 300);
  x.fillStyle = '#96727a'; x.font = `750 32px ${FONT}`; x.fillText(t('loveTempLabel'), 540, 366);
  const temp = `${tempText(r.temp)}°C`;
  let ts = 196; x.fillStyle = '#ff4f70'; do { x.font = `900 ${ts}px "Arial Black",Impact,Arial,sans-serif`; if (x.measureText(temp).width <= 800) break; ts -= 6; } while (ts > 90);
  x.fillText(temp, 540, 566);
  // thermometer bar
  const frac = Math.max(0, Math.min(1, (r.temp - 34) / 7.5)), bx = 190, bw = 700, by = 616, bh = 24;
  x.fillStyle = '#f6dde2'; x.beginPath(); x.roundRect(bx, by, bw, bh, 12); x.fill();
  const fg = x.createLinearGradient(bx, 0, bx + bw, 0); fg.addColorStop(0, '#ffb199'); fg.addColorStop(1, color);
  x.fillStyle = fg; x.beginPath(); x.roundRect(bx, by, Math.max(28, bw * frac), bh, 12); x.fill();
  x.fillStyle = '#ffffff'; x.strokeStyle = color; x.lineWidth = 7; x.beginPath(); x.arc(bx + Math.max(28, bw * frac), by + bh / 2, 17, 0, 7); x.fill(); x.stroke();
  x.fillStyle = '#b5949c'; x.font = `700 24px ${FONT}`; x.textAlign = 'left'; x.fillText('34.0°C', bx, by + 58); x.textAlign = 'right'; x.fillText('41.5°C', bx + bw, by + 58);
  // type name + tagline
  x.textAlign = 'center'; x.fillStyle = '#1a1c2c';
  const name = `${ty.emoji} ${ty.name}`; fitFont(x, name, 840, 900, 100); x.fillText(name, 540, 806);
  x.fillStyle = '#5c5561'; x.font = `750 36px ${FONT}`; wrap(x, ty.tagline, 820).slice(0, 2).forEach((l, i) => x.fillText(l, 540, 874 + i * 50));
  // keywords pills
  let ks = 30; const kw = ty.keywords.map(k => `#${k}`);
  const pillWidths = () => { x.font = `800 ${ks}px ${FONT}`; return kw.map(k => x.measureText(k).width + 46); };
  let pw = pillWidths(); if (pw.reduce((a, b) => a + b + 14, 0) > 840) { ks = 24; pw = pillWidths(); }
  const totalW = pw.reduce((a, b) => a + b + 14, -14); let px = 540 - totalW / 2, py = 960;
  kw.forEach((k, i) => { x.fillStyle = '#ffe9ee'; x.beginPath(); x.roundRect(px, py, pw[i], 54, 27); x.fill(); x.fillStyle = '#c23a5c'; x.font = `800 ${ks}px ${FONT}`; x.fillText(k, px + pw[i] / 2, py + 36); px += pw[i] + 14; });
  // axis bars
  x.textAlign = 'left'; x.fillStyle = '#96727a'; x.font = `800 28px ${FONT}`; x.fillText(t('loveAxesLabel'), 128, 1092);
  const top = 1136, rowH = 118, lx = 128, rx = 952;
  ax.forEach((a, i) => {
    const v = Math.max(0, Math.min(100, Math.round(Number(r.axes[i]) || 0))), y = top + i * rowH;
    x.textAlign = 'left'; x.fillStyle = '#22243a'; x.font = `850 32px ${FONT}`; x.fillText(a.name, lx, y + 32);
    x.textAlign = 'right'; x.fillStyle = '#a6848c'; x.font = `750 26px ${FONT}`; x.fillText(`${a.low}  ${v}  ${a.high}`, rx, y + 32);
    x.fillStyle = '#f5e0e5'; x.beginPath(); x.roundRect(lx, y + 52, rx - lx, 22, 11); x.fill();
    const g = x.createLinearGradient(lx, 0, rx, 0); g.addColorStop(0, '#ffc0b0'); g.addColorStop(1, color); x.fillStyle = g;
    x.beginPath(); x.roundRect(lx, y + 52, Math.max(22, (rx - lx) * v / 100), 22, 11); x.fill();
    x.fillStyle = '#fff'; x.strokeStyle = color; x.lineWidth = 5; x.beginPath(); x.arc(lx + Math.max(22, (rx - lx) * v / 100), y + 63, 13, 0, 7); x.fill(); x.stroke();
  });
  // MBTI + best match + footer
  x.textAlign = 'center'; x.fillStyle = '#f4dce2'; x.fillRect(128, 1618, 824, 3);
  { const el = elementInfo(), parts = []; if (p.type) parts.push(mbtiText()); if (el) parts.push(`${el.label}(${el.hanja})`); if (parts.length) { x.fillStyle = '#b04763'; x.font = `800 27px ${FONT}`; const m = `♥ ${parts.join(' × ')}`; fitFont(x, m, 820, 800, 27); x.fillText(m, 540, 1676); } }
  x.fillStyle = '#22243a'; x.font = `800 28px ${FONT}`; const bestLine = `${t('loveBestTitle')} · ${partners(BEST_PAIRS, r.type).map(o => L.love.types[o.id].name).join(' / ')}`; fitFont(x, bestLine, 820, 800, 28); x.fillText(bestLine, 540, 1728);
  x.fillStyle = '#b5949c'; x.font = `750 24px ${FONT}`; x.fillText(`${location.host}/#love`, 540, 1780);
  return new Promise(res => c.toBlob(res, 'image/png'));
}

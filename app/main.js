let _sceneMods = null;
const loadSceneMods = () => (_sceneMods ||= Promise.all([import('../daily-play/ritual-scenes.js'), import('../daily-play/live-scenes.js')]).then(([r, l]) => ({ createRitualScene: r.createRitualScene, createLiveScene: l.createLiveScene, LIVE_KINDS: l.LIVE_KINDS })));
import { t, L, lang, setLang, detect, typeName, typeFull, coded, named } from './i18n.js';
import * as S from './store.js';
import * as C from './cloud.js';
import * as V from './views.js';
import * as K from './sky.js';
import * as W from './flow.js';
import * as M from './media.js';
import * as H from './charm.js';
import * as B from './table.js';
import * as Q from './care.js';
import * as RC from './recap.js';
import * as R from './rarity.js';
import * as SEO from './seo.js';
import * as RT from './routine.js';
import * as SH from './shop.js';
import { SHOW_PRICES } from './plans.js';
import * as LV from './love.js';
import * as RP from './report.js';
import { bindLottoLab, newLottoNumbers } from './lotto-lab.js';
import { startSpread, drawCards } from './spread.js';
import { preparePhoto } from './photo.js';
import { allowed } from './plans.js';
import { RELS, TYPES, TYPE_IDS, QUIZ, RITUAL_ELEMENT, ELEMENTS, scoreQuiz, scoreCheck, scoreDaily, dailyItems, CORE, REST, typeFromAxes, axesFromType, pillars, stemElement, elementCounts, rng, daily } from './engine.js';

const $ = s => document.querySelector(s), app = $('#app'), dialog = $('#dialog'), body = $('#dialogBody');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
let route = '', scene = null, active = null, busy = false, quiz = null, inv, invCode = '', view = null, rep = {}, fromAuth = false, pendingInvite = null, topic = 0, spread = null, arch = null, rarity = null, shop = null;

// ---------------------------------------------------------------- small helpers
function toast(text) { const n = $('#toast'); n.hidden = false; n.textContent = text; clearTimeout(toast.id); toast.id = setTimeout(() => { n.hidden = true; }, 3200); }
function open(html) { body.innerHTML = html; dialog.classList.remove('sheet'); if (!dialog.open) dialog.showModal(); }
/** Open one date's mood sheet as a bottom-sheet modal. */
function openMoodSheet(date) {
  open(V.moodSheet(date)); dialog.classList.add('sheet');
  const sel = body.querySelector('[data-sheet-mood][aria-pressed="true"]'); sel?.focus({ preventScroll: true });
}
/** Save the chosen mood and the one-line reason straight into that day's record. */
function saveMoodSheet() {
  const f = body.querySelector('#moodSheetForm'); if (!f) return;
  const date = f.dataset.date, sel = f.querySelector('[data-sheet-mood][aria-pressed="true"]'), note = (f.why?.value || '').trim().slice(0, 120), patch = { note };
  if (sel) patch.mood = +sel.dataset.sheetMood;
  if (route === 'records') view.day = date;
  celebrate(S.setDay(date, patch));
  toast(t('moodSaved'));
  dialog.close();
}
const go = r => { if (location.hash === `#${r}`) render(); else location.hash = r; };
const celebrate = ids => { if (ids?.length) setTimeout(() => toast(t('newBadge', { x: ids.map(i => L.badges[i][0]).join(', ') })), 900); };
const inApp = () => /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER\(inapp|; wv\)/i.test(navigator.userAgent);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Swap the reply under a picked button: the box opens smoothly, the words rise in, and a few sparks fly from the button. */
function reply(b, html, sparks) {
  b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); const box = b.parentNode.parentNode.querySelector('.reply-box'), from = box.offsetHeight; box.innerHTML = html; if (calm()) return;
  b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.93)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
  box.animate([{ height: `${from}px`, overflow: 'hidden' }, { height: `${box.offsetHeight}px`, overflow: 'hidden' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  [...box.querySelectorAll('.reply>*')].forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 130 + i * 90, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  const r = (b.querySelector('i') || b).getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, sparks);
}
function burst(x0, y0, sparks) {
  for (let i = 0; i < sparks.n; i++) { const s = document.createElement('span'), a = sparks.up ? -Math.PI / 2 + (Math.random() - .5) * 1.5 : Math.random() * Math.PI * 2, far = 46 + Math.random() * 70, dx = Math.cos(a) * far, dy = Math.sin(a) * far; s.className = 'spark'; s.setAttribute('aria-hidden', 'true'); if (sparks.glyph) s.textContent = sparks.glyph; else { s.style.background = sparks.colors[i % sparks.colors.length]; s.classList.add('dot-spark'); } Object.assign(s.style, { left: `${x0}px`, top: `${y0}px` }); document.body.append(s);
    s.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1) rotate(${(Math.random() - .5) * 80}deg)`, opacity: 1, offset: .55 }, { transform: `translate(calc(-50% + ${dx * 1.15}px),calc(-50% + ${dy + 34}px)) scale(.7)`, opacity: 0 }], { duration: 760 + Math.random() * 380, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' }).onfinish = () => s.remove(); }
}
function repaint() { if (route === 'start') return flow?.refresh(); if (route === 'recap') return recap?.refresh(); const y = scrollY, f = document.activeElement?.name; if (V.RITUALS.includes(route) || /^((charm|gift|table)(\/|$)|quest$)/.test(route) || (quiz && !quiz.done) || route.startsWith('i/') || route.startsWith('love') || (spread && !spread.done)) return; if (f && app.contains(document.activeElement)) return; paint(); scrollTo({ top: y, behavior: 'instant' }); }

// ---------------------------------------------------------------- analytics (GA4)
// The Google tag sends one page_view by itself when the page loads (GA4 cannot turn that off),
// so the first render is not sent from here. Every later hash-route change gets one page_view
// with the new title and URL, after the view has rendered. The tag lives in index.html and loads
// on todayluck.kr only; history-based page views are off in GA4, so nothing is counted twice.
let gaUrl = null;
function pageview() {
  if (typeof gtag !== 'function') return;
  const url = location.href;
  if (gaUrl === null) { gaUrl = url; return; }
  if (url === gaUrl) return;
  const from = gaUrl; gaUrl = url;
  gtag('event', 'page_view', { page_title: document.title, page_location: url, page_referrer: from });
}

// ---------------------------------------------------------------- routing
function parse() { let r = decodeURIComponent(location.hash.slice(1)) || 'home'; if (r === 'profile') r = 'me'; if (!SHOW_PRICES && /^shop(\?|$)/.test(r)) { const g = new URLSearchParams(r.slice(5)).get('gift'); return g && g !== 'own' && H.charmOk(g) ? `gift/${g}` : 'charm'; } if (r.startsWith('shop?')) return 'shop'; const [a, b, c] = r.split('/');
  if (V.RITUALS.includes(r) || ['home', 'me', 'friends', 'records', 'quiz', 'mypage', 'sky', 'start', 'charm', 'shop', 'table', 'quest', 'recap', 'rarity', 'love', 'love/result'].includes(r)) return r; if (a === 'love' && b === 'type' && Object.hasOwn(L.love.types, c)) return r; if (a === 'love') return 'love'; if (a === 'test') return b === 'love' ? 'love' : 'me'; if (a === 'table' && B.tableOk(b)) return r; if (a === 'charm' && H.charmOk(b) && (b !== 'own' || ownText())) return r; if (a === 'gift' && b !== 'own' && H.charmOk(b)) return r; if (a === 'meet' && W.meetOk(b)) return r; if (a === 'report' && V.REPORTS[b]) return r; if (a === 'spread' && ['2', '3'].includes(b)) return r; if (a === 'quiz' && ['daily', 'core', 'deep', 'result'].includes(b)) return b === 'result' && !S.state.tests.check ? 'quiz' : b === 'deep' && !S.state.tests.check ? 'quiz/core' : r; if (a === 'type' && TYPES[b]) return r; if (a === 'i' && /^[a-z2-9]{12}$/.test(b || '')) return r; return 'home'; }
let skyTab = 'map', map = null, flow = null, desk = null, table = null, quest = null, recap = null, ownDraft = '', love = null;
const photos = { palm: null, face: null }; // this visit's picked photo per report: { status, data, preview, name, width, height, error, reason, reading }
const ownText = () => ownDraft || S.entries(S.today(), 'charms').find(x => x.id === 'own')?.text;
function paintSky() { map?.dispose(); map = null; app.innerHTML = K.page(skyTab); const box = $('.sky-map'); if (box) K.startMap(box, l => open(l.length === 1 ? K.personBox(l[0]) : K.listBox(l))).then(m => { if (m && box.isConnected) map = m; else m?.dispose(); }).catch(() => toast(t('skyFail'))); }
/** Bring in today's people, then refresh only what shows them. */
let giftsAt = 0, again = false, fromSky = false;
function loadSky() { Promise.all([K.load(), C.member() && C.cloud.sky && Date.now() - giftsAt > 60000 ? (giftsAt = Date.now(), C.loadGifts().then(() => true).catch(() => false)) : false]).then(x => { if (!x.some(Boolean) || dialog.open && route === 'sky') return; if (route === 'sky') repaint(); else if (route === 'home') { const c = $('.sky-card'), g = $('.guide'); if (c) c.outerHTML = K.homeCard(); if (g) g.outerHTML = W.guideCard(); } }); }
function setSky(patch) { const s = { ...K.mySky(), ...patch }; s.n ??= Math.floor(Math.random() * 1000); S.setProfile({ sky: s }); }
function paint() {
  V.setDrafts(draft());
  const [a, b] = route.split('/');
  if (V.RITUALS.includes(route)) { app.innerHTML = V.ritualPage(route); if (route === 'numbers') bindLottoLab(); startScene(route); }
  else if (a === 'mypage') app.innerHTML = V.myPage(arch); else if (a === 'spread') paintSpread(+b); else if (a === 'me') app.innerHTML = V.me(); else if (a === 'friends') app.innerHTML = V.friends(S.state.invite ? M.inviteLink(S.state.invite) : ''); else if (a === 'records') app.innerHTML = V.records(view);
  else if (a === 'charm' && !b) { app.innerHTML = H.shelf(); H.bindAI?.(app, { toast, onLogin: () => auth(false) }); } else if (a === 'charm' || a === 'gift') { desk?.dispose(); desk = H.desk(app, b, { gift: a === 'gift', own: b === 'own' ? ownDraft : '', calm: calm(), onSeal: (x, y) => burst(x, y, { n: 22, colors: ['#d93a30', '#f3b33d', '#c8ff2e', '#243ed3'] }) }); }
  else if (a === 'quest') { quest?.dispose(); quest = Q.play(app, { calm: calm(), back: () => go('today'), cheer: (x, e) => { const r = x.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, { n: 26, glyph: ['🌿', '✨', '🍞', '💎', '💧'][e], up: true }); } }); }
  else if (a === 'recap') { recap?.dispose(); recap = RC.play(app, { calm: calm(), made: (x, name) => showMade(x, name, t('rcMade')), fail: () => toast(t('retry')) }); }
  else if (a === 'table' && !b) { app.innerHTML = B.startPage(); B.sweep().catch(() => {}); }
  else if (a === 'table') { table?.dispose(); table = B.sit(app, b, { link: M.tableLink, say: toast, calm: calm(), gone: () => { dialog.close(); go('table'); }, confirm: () => open(V.confirmBox(t('tbCloseAsk'), t('tbClose'), 'table-close')), made: x => showMade(x, `TODAYLUCK_table_${S.today()}.png`, t('tbEndTitle')) }); }
  else if (a === 'sky') paintSky(); else if (a === 'love') { love?.dispose(); love = LV.play(app, route, { toast, share, made: (blob, name, title) => showMade(blob, name, title), go }); } else if (a === 'rarity') { rarity?.dispose(); rarity = R.play(app, { toast, share: (text, url) => share(text, url), onType: code => { if (route === 'rarity') SEO.apply('rarity', code || undefined); } }); } else if (a === 'shop') { shop?.dispose(); shop = SH.play(app, { toast, share: (text, url) => share(text, url), open, close: () => dialog.close() }); } else if (a === 'start') { flow?.dispose(); flow = W.startFlow(app, { signIn: V.loginButton, onStep: x => x && toast(t(x)) }); }
  else if (a === 'meet') { if (W.todayEl() < 0) sessionStorage.setItem('todayluck-meet', b); else sessionStorage.removeItem('todayluck-meet'); app.innerHTML = W.meetPage(b); }
  else if (a === 'type') app.innerHTML = V.typePage(b); else if (a === 'report') { rep.photo = photos[b] || null; app.innerHTML = V.report(b, rep); }
  else if (a === 'quiz') app.innerHTML = !b ? V.checkPage() : b === 'result' ? V.checkResult() : quiz.done ? V.dailyDone() : V.quizPage(quiz); else if (a === 'i') app.innerHTML = quiz?.invite ? V.quizPage(quiz, inv) : V.invitePage(inv); else app.innerHTML = V.home();
  if (/^report\/(saju|year|palm|face)$/.test(route)) RT.noteVisit(route.split('/')[1]);
  SEO.apply(route, route === 'rarity' ? R.currentType() : undefined);
}
function render() {
  clearDrawStages(); scene?.dispose(); scene = null; active = null; map?.dispose(); map = null; flow?.dispose(); flow = null; desk?.dispose(); desk = null; table?.dispose(); table = null; quest?.dispose(); quest = null; recap?.dispose(); recap = null; spread?.it?.dispose(); spread = null; rarity?.dispose(); rarity = null; shop?.dispose(); shop = null; love?.dispose(); love = null; busy = false; if (dialog.open) dialog.close(); { const was = route; route = parse(); const raw = decodeURIComponent(location.hash.slice(1)) || 'home'; if ((raw.startsWith('test/') || raw.startsWith('love/')) && raw !== route) history.replaceState(history.state, '', `#${route}`); if (route === 'rarity') R.enter(); if (route.startsWith('love')) LV.enter(route); if (V.RITUALS.includes(route) || route === 'quiz/daily') fromSky = was === 'sky' || (fromSky && was === route); else fromSky = false; if (route === 'start' && was !== 'start') W.resetFlow(again); again = false; } const [a, b] = route.split('/'), nav = ['me', 'quiz', 'type', 'report', 'rarity', 'love'].includes(a) ? 'me' : a === 'i' ? 'friends' : a === 'recap' ? 'records' : ['friends', 'records', 'mypage'].includes(a) ? a : 'home';
  document.querySelectorAll('[data-nav]').forEach(x => x.dataset.nav === nav ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  quiz = a === 'quiz' && b && b !== 'result' ? newCheck(b) : null; if (a === 'records') view = { month: S.today().slice(0, 7), day: S.today() }; if (a === 'report') rep = b === 'saju' && S.dayOf(S.today())?.saju ? { aiText: S.dayOf(S.today()).saju } : {}; if (a === 'mypage') arch = { tab: 'all', n: 10, open: new Set() };
  if (a === 'i') { invCode = b; inv = undefined; C.readInvite(b).then(x => { inv = x; }).catch(() => { inv = null; toast(t('cloudOff')); }).finally(() => { if (route === `i/${b}`) paint(); }); }
  if (['friends', 'mypage'].includes(a) && C.member()) C.loadFriends().then(celebrate).catch(() => toast(t('cloudOff')));
  header(); paint(); scrollTo({ top: 0, behavior: 'instant' }); if (['home', 'sky'].includes(a)) loadSky();
  const name = V.RITUALS.includes(route) ? t(route + 'Short') : { me: t('meTitle'), love: t('loveTitle'), rarity: t('rarityTitle'), mypage: t('myPage'), spread: a === 'spread' && t(`spread${b}Title`), friends: t('friendsTitle'), records: t('recordsTitle'), sky: t('skyTitle'), start: t('flTitle'), charm: t('cmTitle'), shop: t('shTitle'), table: t('tbTitle'), quest: t('caQuest'), recap: t('rcTitle'), gift: t('cmGot'), meet: t('mtTitle'), quiz: t('quizTitle'), type: typeFull(b), report: V.REPORTS[b] && t(V.REPORTS[b]) }[a] || t('brandLine');
  if (!SEO.apply(route, route === 'rarity' ? R.currentType() : undefined)) document.title = `TODAYLUCK — ${name}`;
  pageview();
}
function header() { const n = $('#authBox'), html = V.authBox(); if (header.last !== html) n.innerHTML = header.last = html; if (route === 'mypage') n.querySelector('a')?.setAttribute('aria-current', 'page'); else n.querySelector('a')?.removeAttribute('aria-current'); }
/** Change the language in place. A check being answered keeps its answers. */
async function switchLang(next) {
  await setLang(next); const u = new URL(location.href); if (u.searchParams.has('l')) { u.searchParams.delete('l'); history.replaceState(history.state, '', u); }
  shell(); if (quiz || route === 'rarity' || route.startsWith('love') || route.startsWith('i/')) { header(); paint(); } else render();
}
function shell() {
  $('#langTop').value = lang; $('#langNow').textContent = { ko: '한국어', en: 'English', ja: '日本語', zh: '中文' }[lang]; $('#langNow').dataset.short = lang.toUpperCase();
  document.querySelectorAll('[data-t]').forEach(n => { n.textContent = t(n.dataset.t); }); document.querySelectorAll('[data-label]').forEach(n => n.setAttribute('aria-label', t(n.dataset.label)));
  $('meta[name=description]').content = t('metaDesc');
}

// ---------------------------------------------------------------- plays
/** The three lines the draw machine shows while the paper feeds (0, 1.4s, 2.8s). */
let drawStages = [];
function clearDrawStages() { drawStages.forEach(clearTimeout); drawStages = []; }
function startDrawStages(task) {
  clearDrawStages();
  const stage = i => () => { if (active !== task || !task.running || task.done) return; const line = t(`drawStage${i}`); const s = $('#ritualStatus'), c = $('#sceneCaption'); if (s) s.textContent = line; if (c) c.textContent = line; };
  stage(1)(); drawStages = [1400, 2800].map((ms, i) => setTimeout(stage(i + 2), ms));
}
function startScene(kind, fixed) {
  const d = fixed || S.reading(), data = V.sceneData(d), mount = $('#sceneMount'), task = active = { kind, d, data, selected: new Set(), index: 2, running: false, done: false };
  loadSceneMods().then(({ createRitualScene, createLiveScene, LIVE_KINDS }) => {
    if (active !== task || !mount.isConnected) return;
    const classic = () => createRitualScene(mount, kind, data, { onAction: sceneAction, onProgress: numbers, onComplete: finish });
    const recover = () => { if (active !== task) return; scene = classic(); if (task.running && !scene?.run({ index: task.index })) finish(); };
    scene = LIVE_KINDS.includes(kind) ? createLiveScene(mount, kind, data, { onBegin: begin, onComplete: finish, onFail: recover }) : classic();
    if (!scene) { mount.innerHTML = V.fallbackImage(kind); $('#sceneCaption').textContent = ''; }
  }).catch(() => {
    if (active === task && mount.isConnected) { mount.innerHTML = V.fallbackImage(kind); $('#sceneCaption').textContent = ''; }
  });
}
function paintSpread(n) {
  spread?.it?.dispose(); const id = `${n}-${topic}`, saved = S.entries(S.today(), 'spreads').find(x => x.id === id), cards = saved?.cards || drawCards(n, topic), mine = spread = { n, topic, cards, id, done: saved, it: null };
  app.innerHTML = V.spreadPage(n, topic, saved); if (!allowed(`spread${n}`, C.cloud.pass)) { mine.done = true; return; } const say = x => { if (spread === mine) $('#spreadStatus').innerHTML = x; };
  mine.it = startSpread($('#spreadStage'), cards, { done: !!saved, label: t('tarot'), onReady: () => say(t('pickMore', { n })), onPick: left => say(left ? t('pickMore', { n: left }) : '…'),
    onFinish: () => { if (spread !== mine) return; mine.done = { id, n, topic, cards }; S.keep(S.today(), 'spreads', mine.done); const box = $('#spreadResult'); box.innerHTML = V.spreadResult(mine.done); box.hidden = false; say(`<strong>${t('resultReady')}</strong>`); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
}
function numbers(n) { const row = $('#numberProgress'); if (!row || !active) return; row.innerHTML = active.d.numbers.map((x, i) => `<span ${i < n ? 'class="revealed"' : ''}>${i < n ? String(x).padStart(2, '0') : '?'}</span>`).join(''); if (active.running) $('#ritualStatus').textContent = `${n} / 6`; }
/** A signal with nothing in it yet asks first; one picked by hand can be changed by pressing it again. */
function band(id) { if (active?.kind !== 'frequency' || active.running || active.done || !V.SIGNALS.includes(id)) return; if (!V.signalValue(id) || (active.selected.has(id) && V.signalByHand(id))) return open(V.signalBox(id)); light(id); }
function light(id) {
  active.selected.add(id); scene?.select(id); const n = active.selected.size, full = V.SIGNALS.length; document.querySelectorAll('[data-band]').forEach(x => { x.outerHTML = V.signalButton(x.dataset.band, active.selected.has(x.dataset.band)); });
  $('#ritualPrimary').disabled = n < full; $('#ritualPrimary').classList.toggle('ready', n === full); $('#ritualStatus').textContent = n === full ? t('signalReady') : t('signalN', { n }); navigator.vibrate?.(6 + n * 5);
}
function pickSignal(x) {
  const [id, v] = x.split(':'); if (active?.kind !== 'frequency' || active.running || active.done) return; if (id === 'job') S.setProfile({ job: v }); else if (id === 'mood') celebrate(S.setDay(S.today(), { mood: +v })); else S.setProfile({ pick: { ...S.state.profile.pick, [id === 'zodiac' ? 'sign' : id]: +v } });
  dialog.close(); active.d = S.reading(); Object.assign(active.data, V.sceneData(active.d)); light(id);
}
function sceneAction(a) { if (!active || active.running || busy) return; if (a.startsWith('band:')) band(a.slice(5)); else play(a.startsWith('card:') ? +a.slice(5) : undefined); }
function play(index = 2) {
  if (!active || active.running || busy) return; if (active.done) { $('#ritualResult').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; } if (active.kind === 'frequency' && active.selected.size < V.SIGNALS.length) return toast(t('signalNeed'));
  begin(index); if (!scene?.run({ index })) { const task = active; setTimeout(() => { if (active === task) finish(); }, 900); }
}
function begin(index = active?.index ?? 2) { if (!active || active.running || active.done) return; Object.assign(active, { index, running: true }); const x = t(active.kind + 'Run'), b = $('#ritualPrimary'); b.disabled = true; b.textContent = x; $('#ritualStatus').textContent = x; $('#sceneCaption').textContent = x; if (active.kind === 'draw') startDrawStages(active); }
const backSky = () => `<p class="back-sky"><a class="primary-button" href="#sky">${t('fillBack')} ${V.arrow}</a></p>`;
function finish() {
  if (!active || active.done) return; clearDrawStages(); active.running = false; active.done = true; const won = S.mark(active.kind, active.d), box = $('#ritualResult'); if (!box) return;
  box.innerHTML = V.result(active.kind, active.d); box.hidden = false; const b = $('#ritualPrimary'); b.disabled = false; b.innerHTML = `${t('resultBtn')} <span aria-hidden="true">↓</span>`; $('#ritualStatus').innerHTML = `<strong>${t('resultReady')}</strong>`; $('#sceneCaption').hidden = true; if (active.kind === 'numbers') numbers(6); if (fromSky) box.insertAdjacentHTML('afterbegin', backSky()); const meet = active.kind === 'draw' && sessionStorage.getItem('todayluck-meet'); if (meet) box.insertAdjacentHTML('afterbegin', `<p><a class="primary-button" href="#meet/${V.esc(meet)}">${t('mtResult')} ${V.arrow}</a></p>`); celebrate(won);
}
function replay() {
  if (!active || busy) return; clearDrawStages(); active.done = active.running = false; active.selected.clear(); const k = active.kind;
  if (k === 'numbers') { // every re-draw is a fresh combination: new random numbers and new balls in the machine
    const nums = newLottoNumbers(active.d.numbers); active.d = { ...active.d, numbers: nums }; active.data = V.sceneData(active.d); scene?.dispose(); scene = null; startScene(k, active.d);
  } else scene?.reset();
  $('#ritualResult').hidden = true; const c = $('#sceneCaption'), b = $('#ritualPrimary'); c.hidden = false; c.textContent = t(k + 'Cap'); b.disabled = k === 'frequency'; b.innerHTML = `${t(k + 'Btn')} ${V.arrow}`;
  $('#ritualStatus').textContent = k === 'frequency' ? t('signalN', { n: 0 }) : t('directTouch'); document.querySelectorAll('[data-band]').forEach(x => x.setAttribute('aria-pressed', 'false')); b.classList.remove('ready'); if (k === 'numbers') numbers(0); scrollTo({ top: 0, behavior: 'instant' });
}

// ---------------------------------------------------------------- sharing
async function share(text, url) { const r = await M.share(text, url); if (r === 'copied') toast(t('copied')); else if (r === 'manual') open(`<h2 id="dialogTitle">${t('share')}</h2><p>${t('copyFail')}</p><label class="field"><textarea readonly>${V.esc(`${text}\n${url}`)}</textarea></label>`); }
const stamp = d => `TODAYLUCK_${active.kind}_${d.date}`;
let made = null; // the picture or video on show: { file, url }
function showMade(blob, name, title) {
  if (made) URL.revokeObjectURL(made.url); const file = new File([blob], name, { type: blob.type.split(';')[0] }); made = { file, url: URL.createObjectURL(file) };
  open(V.madeBox(title, made.url, file.type.startsWith('video'), !!navigator.canShare?.({ files: [file] })));
}
async function image() { const task = active, line = $('#exportStatus'); line.textContent = t('loading'); try { const blob = await M.imageCard(task.kind, task.d); if (active !== task) return; line.textContent = t('imageDone'); showMade(blob, stamp(task.d) + '.png', t('imageDone')); } catch { line.textContent = t('retry'); } }
async function video() {
  if (!active?.done || busy) return; if (!scene?.canvas || !M.canRecord()) return toast(t('videoNo')); const task = active, line = $('#exportStatus'), b = $('[data-action=video]'); busy = true; b.disabled = true; line.textContent = t('videoMaking'); $('.ritual-stage-wrap').scrollIntoView({ block: 'center' });
  try { const blob = await M.recordVideo(scene, task.kind, task.d, task.index, () => active === task); if (blob) { line.textContent = t('videoDone'); showMade(blob, `${stamp(task.d)}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`, t('videoDone')); } } catch { if (active === task) line.textContent = t('videoNo'); } finally { if (active === task) { busy = false; b.disabled = false; } }
}

// ---------------------------------------------------------------- account
function auth(join) { open(V.authForm(join)); fromAuth = true; C.init().catch(() => {}); } // load the sign-in code now so the popup opens straight from the click
async function login() {
  const top = fromAuth && dialog.open;
  if (inApp()) { const kakao = /KAKAOTALK/i.test(navigator.userAgent), android = /Android/i.test(navigator.userAgent), url = location.href; const href = kakao ? `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}` : android ? `intent://${url.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end` : ''; return open(`<h2 id="dialogTitle">${t('loginGoogle')}</h2><p>${t('inApp')}</p>${href ? `<a class="primary-button" href="${V.esc(href)}">${t('openOutside')}</a>` : `<label class="field"><textarea readonly>${V.esc(url)}</textarea></label>`}`); }
  try { await C.signIn(); toast(t('welcome', { name: S.state.profile.name || t('someone') })); if (dialog.open) dialog.close(); await C.loadFriends().then(celebrate).catch(() => {}); if (pendingInvite) await befriend(); else if (!S.state.profile.birth || route === 'start') go('start'); else if (top || C.cloud.fresh) go('mypage'); else afterLogin(); return true; }
  catch (e) { console.warn('login', e.code || e.message); if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) toast(e.message === 'cloud-off' ? t('cloudOff') : t('loginFail')); }
}
function afterLogin() { if (V.RITUALS.includes(route) && active?.done) $('.save-hint')?.remove(); else repaint(); }
async function befriend() { const i = pendingInvite || inv; if (!i) return; if (!C.member()) { pendingInvite = i; return login(); } pendingInvite = null; if (i.owner === C.cloud.user.uid) return go('friends'); try { await C.connect(i.code, i.owner); toast(t('nowFriends', { name: i.name || t('someone') })); go('friends'); } catch (e) { console.warn(e.code || e.message); toast(t('cloudOff')); } }
async function invite(renew) { try { const c = await C.myInvite(renew === true); if (route === 'friends') repaint(); if (renew !== true) await share(t('inviteText'), M.inviteLink(c)); else toast(t('saved')); } catch (e) { console.warn(e.code || e.message); toast(t('cloudOff')); } }
function exportAll() { const { dirty, ...data } = S.state; M.download(new Blob([JSON.stringify({ app: 'TODAYLUCK', exportedAt: new Date().toISOString(), ...data, friends: C.cloud.friends, answers: C.cloud.answers }, null, 2)], { type: 'application/json' }), `TODAYLUCK_${S.today()}.json`); }
async function removeAll() { if (!C.member()) { S.wipe(); dialog.close(); toast(t('deleted')); return go('home'); } const b = body.querySelector('.danger-button'); b.disabled = true; b.textContent = t('loading'); try { await B.sweep(true).catch(() => {}); await C.removeAccount(); dialog.close(); toast(t('deleted')); go('home'); } catch (e) { console.warn(e.code || e.message); dialog.close(); toast(t('reLogin')); } }

// ---------------------------------------------------------------- questions, reports
const DRAFT = 'todayluck-check';
/** Unfinished answers of the 48 / 120, kept on this device. */
function draft() { let x = null; try { x = JSON.parse(localStorage.getItem(DRAFT)); } catch {} const ok = k => typeof x?.[k] === 'string' && /^[0-5]{120}$/.test(x[k]) ? x[k] : ''; return { core: ok('core'), deep: ok('deep') }; }
function setDraft(mode, text) { try { localStorage.setItem(DRAFT, JSON.stringify({ ...draft(), [mode]: text })); } catch {} }
function newCheck(mode) {
  if (mode === 'daily') return { mode, i: 0, a: [], order: dailyItems(S.today()), done: !!S.dayOf(S.today())?.self };
  const order = mode === 'core' ? CORE : REST, a = [...draft()[mode]].map(Number), first = order.findIndex(id => !a[id]); return { mode, order, a, i: Math.max(0, first) };
}
function finishCheck(q) {
  if (q.mode === 'daily') { const axes = scoreDaily(q.a); S.setDay(S.today(), { self: { type: typeFromAxes(axes, S.state.profile.type), axes } }); q.done = true; paint(); if (fromSky) app.querySelector('.subpage').insertAdjacentHTML('afterbegin', backSky()); return scrollTo(0, 0); }
  const old = [...(S.state.tests.check?.a || '0'.repeat(120))]; for (const id of q.order) old[id] = String(q.a[id]); const a = old.join(''), { axes } = scoreCheck(a);
  S.state.tests.check = { a, at: S.today() }; setDraft(q.mode, ''); quiz = null; S.setProfile({ axes, type: typeFromAxes(axes, S.state.profile.type) }); go('quiz/result');
}
function newQuiz(peer = false) { const r = rng(S.state.profile.seed + (peer ? invCode : S.today())), order = QUIZ.map((_, i) => i); for (let i = order.length - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } return { i: 0, a: [], order, invite: peer }; }
async function answer(v) {
  const q = quiz; if (!q || q.lock) return; q.a[q.order[q.i]] = v; if (q.mode === 'core' || q.mode === 'deep') setDraft(q.mode, Array.from({ length: 120 }, (_, k) => q.a[k] || 0).join('')); if (q.i < q.order.length - 1) { q.i++; paint(); $('.statement').focus({ preventScroll: true }); return; }
  if (!q.invite) return finishCheck(q); const axes = scoreQuiz(q.a);
  q.lock = true; try { await C.sendAnswer(inv.code, q.a, q.name, q.rel); quiz = null; app.innerHTML = V.answerDone(inv, typeFromAxes(axes)); scrollTo(0, 0); } catch (e) { console.warn(e.code || e.message); q.lock = false; toast(t('cloudOff')); }
}
function dream(text, extra) {
  const low = text.toLowerCase(), hits = extra ?? L.dreams.map(([, keys], i) => keys.split(lang === 'en' ? ',' : ' ').some(k => k.trim() && (lang === 'en' ? new RegExp(`\\b${k.trim()}`).test(low) : low.includes(k.trim()))) ? i : -1).filter(i => i >= 0);
  rep = { ...rep, text, hits, none: !hits.length && !!text, aiText: '', id: (extra && rep.id) || Date.now() }; if (text) S.keep(S.today(), 'dreams', { id: rep.id, text: text.slice(0, 400), hits }); paint();
}
async function ai(kind) {
  const b = $('[data-action=ai]'); b.disabled = true; b.textContent = t('aiWait'); const d = S.reading(), p = S.state.profile, x = p.birth ? pillars(p.birth, p.time, p.zone) : null, here = route;
  try { const r = await fetch('/api/reading', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${await C.idToken()}` }, body: JSON.stringify({ kind, lang, type: p.type, sub: p.sub || '', mode: d.mode, tarot: d.tarot, me: x ? ELEMENTS[stemElement(x.day[0])] : '', counts: x ? elementCounts(x) : [], dream: kind === 'dream' ? rep.text : '', job: p.job || '' }) }), j = await r.json().catch(() => ({}));
    if (here !== route) return; if (r.ok && j.text) { rep.aiText = j.text; if (kind === 'dream') S.keep(S.today(), 'dreams', { id: rep.id, ai: j.text }); else S.setDay(S.today(), { saju: j.text }); paint(); } else { toast(r.status === 429 ? t('aiLimit') : t('aiFail')); rep.ai = false; paint(); } } catch { if (here === route) { toast(t('aiFail')); paint(); } }
}

async function aiSpread(b) {
  const x = spread, day = S.today(); b.disabled = true; b.textContent = t('aiWait');
  try { const r = await fetch('/api/reading', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${await C.idToken()}` }, body: JSON.stringify({ kind: 'tarot', lang, type: S.state.profile.type, sub: S.state.profile.sub || '', mode: S.reading().mode, cards: x.cards, topic: x.topic }) }), j = await r.json().catch(() => ({}));
    if (r.ok && j.text) { x.done = { ...x.done, ai: j.text }; S.keep(day, 'spreads', { id: x.id, ai: j.text }); if (spread === x) $('#spreadResult').innerHTML = V.spreadResult(x.done); } else { toast(r.status === 429 ? t('aiLimit') : t('aiFail')); b.closest('.ai-box')?.remove(); } } catch { toast(t('aiFail')); b.disabled = false; b.textContent = `✦ ${t('aiRead')}`; }
}

// ---------------------------------------------------------------- composite AI report (#report/full)
/** Publish the full AI report. Requires a valid pass (beta: set by the payment server) and a signed-in account. */
async function aiFullReport() {
  if (!C.member()) return auth(false);
  if (!RP.entitled()) { open(V.reportBox()); return; }
  if (RP.fullState.status === 'loading') return;
  const here = route; RP.fullState.status = 'loading'; RP.fullState.error = ''; paint();
  try {
    const r = await fetch('/api/reading', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${await C.idToken()}` }, body: JSON.stringify(RP.reportPayload()) }), j = await r.json().catch(() => ({}));
    if (route !== here) return;
    if (r.ok && (j.report || j.text)) { RP.fullState.status = 'done'; RP.fullState.error = ''; RP.fullState.data = j.report ? { report: j.report, text: j.text || '' } : { text: j.text }; }
    else { RP.fullState.status = 'error'; RP.fullState.error = r.status === 402 ? 'pass' : 'fail'; if (r.status === 429) toast(t('aiLimit')); else if (r.status === 401) toast(t('loginFail')); }
  } catch { if (route === here) { RP.fullState.status = 'error'; RP.fullState.error = 'fail'; } }
  if (route === here) paint();
}
async function reserveReport(b) {
  b.disabled = true; const res = await RP.startReportCheckout({ uid: C.cloud.user?.uid || '' });
  dialog.close(); if (res?.status === 'preview') { toast(t('frSheetReserved')); paint(); }
}

// ---------------------------------------------------------------- palm & face photos
/** Resize the picked photo on this device, then show it ready to measure. */
async function pickPhoto(kind, file) {
  const here = `report/${kind}`, prev = photos[kind]?.data ? photos[kind] : { status: 'idle' };
  try {
    const x = await preparePhoto(file); if (route !== here) return;
    photos[kind] = { status: 'ready', data: x.dataUrl, preview: x.dataUrl, name: file.name || '', width: x.width, height: x.height, error: '', reason: '' };
  } catch (e) { if (route !== here) return; photos[kind] = { ...prev, error: e.code || 'decode', reason: '' }; }
  paint(); $('#photoBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
async function measurePhoto(kind) {
  const ph = photos[kind], here = `report/${kind}`; if (!ph?.data || ph.status === 'loading') return; if (!C.member()) return auth(false);
  photos[kind] = { ...ph, status: 'loading', error: '', reason: '' }; paint();
  const fail = (error, reason = '') => { if (route !== here) return; photos[kind] = { ...photos[kind], status: 'ready', error, reason }; paint(); };
  try {
    const res = await fetch('/api/reading', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${await C.idToken()}` }, body: JSON.stringify({ kind, lang, image: ph.data, type: S.state.profile.type, mode: S.reading().mode }) }), j = await res.json().catch(() => ({}));
    if (route !== here) return;
    if (res.ok && (j.reading?.summary || j.text)) {
      const reading = { title: j.reading?.title || '', keywords: j.reading?.keywords || [], sections: j.reading?.sections || [], summary: j.reading?.summary || j.text, advice: j.reading?.advice || '', date: S.today(), at: Date.now(), kind };
      S.setPhotoReading(kind, reading); photos[kind] = { ...photos[kind], status: 'done', reading, error: '', reason: '' }; paint();
      requestAnimationFrame(() => $('#photoResult')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } else if (res.status === 422 && j.error === 'retake') fail('retake', j.message || '');
    else if (res.status === 429) fail('limit'); else if (res.status === 401) fail('auth'); else if (res.status === 400) fail('bad'); else if (res.status === 422) fail('refusal'); else fail('fail');
  } catch { fail('fail'); }
}

// ---------------------------------------------------------------- events
const actions = {
  'save-made': () => { M.download(made.file, made.file.name); $('#madeNote').textContent = `✓ ${t('savedFile')}`; }, 'share-made': () => navigator.share({ files: [made.file] }).catch(() => {}),
  'table-link': () => share(t('tbShare'), M.tableLink(table.id, true)), 'table-close': () => { dialog.close(); table?.close(); },
  'charm-make': () => desk?.make(), 'charm-save': async () => { if (desk?.done()) showMade(await desk.blob(), `TODAYLUCK_${desk.id}_${S.today()}.png`, t('cmDone')); }, 'charm-gift': () => desk?.done() && share(t('cmShare', { x: desk.title }), desk.id === 'own' ? `${M.SITE}/?l=${lang}#charm` : M.charmLink(desk.id)),
  primary: () => play(), replay, video, image, login, signin: () => auth(false), signup: () => auth(true), invite, menu: () => open(V.menu()), close: () => dialog.close(), profile: () => open(V.profileForm()), privacy: () => open(V.privacy()),
  'nudge-close': b => { V.closeNudge(b.dataset.kind); const box = b.closest('.guest-nudge'); if (!box) return; if (calm()) { box.remove(); return; } const s = getComputedStyle(box), h = box.offsetHeight; box.style.overflow = 'hidden'; box.animate([{ height: `${h}px`, opacity: 1, marginTop: s.marginTop, marginBottom: s.marginBottom, paddingTop: s.paddingTop, paddingBottom: s.paddingBottom }, { height: '0px', opacity: 0, marginTop: '0px', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px' }], { duration: 240, easing: 'ease-out', fill: 'forwards' }).onfinish = () => box.remove(); },
  share: () => active?.done && share(M.shareText(active.kind, active.d), M.typeLink(active.kind === 'draw' || active.kind === 'frequency' ? active.d.mode : '', active.kind)),
  'share-type': () => { const id = S.state.profile.type; share(t('shareType', { x: `${coded(id, S.state.profile.axes)} · ${id} ${typeName(id)}` }), M.typeLink(id, 'quiz')); },
  'check-redo': b => { const mode = b.dataset.mode; if (mode === 'daily') { quiz = { ...newCheck('daily'), done: false }; paint(); return scrollTo(0, 0); } setDraft(mode, ''); go('quiz/' + mode); },
  'hero-pick': b => { V.setHero(b.dataset.v); repaint(); },
  'share-day': () => { const x = S.dayOf(S.today()).self; share(`${t('dayResult')} ${coded(x.type, x.axes)} · ${x.type} ${typeName(x.type)}`, M.typeLink(x.type, 'quiz')); },
  place: () => open(K.placeBox()), begin: () => go('start'), 'begin-again': () => { again = true; go('start'); },
  match: async () => { if (W.todayEl() < 0) { toast(t('gfNeedDraw')); return go('draw'); } open(await W.matchBox(meetUrl())); }, 'match-share': () => share(t('mtTitle'), meetUrl()),
  call: b => share(t('tmShare', { x: L.elements[ELEMENTS[b.dataset.el]] }), M.typeLink('', 'draw')),
  gift: async b => {
    if (!C.member()) return auth(false); if (!K.mySky().on || !K.mySky().p) { toast(t('gfNeedOn')); return open(K.placeBox()); } const x = K.find(b.dataset.id), el = W.todayEl(); if (!x) return; b.disabled = true;
    try { await C.flush(); await C.sendGift(x.id, el); navigator.vibrate?.(15); open(K.personBox(x)); toast(t('gfSent', { x: L.elements[ELEMENTS[el]] })); } catch (e) { console.warn('gift', e.code || e.message); b.disabled = false; toast(t('cloudOff')); }
  }, 'place-clear': () => { setSky({ p: '', on: false, job: false }); dialog.close(); paint(); }, 'sign-how': () => open(K.signBox()),
  'map-in': () => map?.in(), 'map-out': () => map?.out(), 'map-near': () => map?.near(), 'map-all': () => map?.all(),
  'ask-question': () => { const q = V.question(S.reading()); share(t('qShare', { q: q.q, a: q.a[0], b: q.a[1] }), M.typeLink('', 'home')); },
  'quiz-back': () => { if (quiz?.i) { quiz.i--; paint(); } }, befriend,
  logout: async () => { try { await C.signOut(); } catch (e) { console.warn('logout', e.code || e.message); } go('home'); },
  answer: b => { const x = C.cloud.answers?.find(a => a.id === b.dataset.id); if (x) open(V.answerBox(x)); },
  'invite-new': () => open(V.confirmBox(t('inviteNewAsk'), t('inviteNew'), 'invite-renew')), 'invite-renew': () => { dialog.close(); invite(true); },
  delete: () => open(V.confirmBox(t('deleteAsk'), t('deleteYes'), 'delete-yes', true)), 'delete-yes': removeAll, export: exportAll, reminder: () => { M.download(M.reminderFile(), 'todayluck-daily.ics'); toast(t('reminderNote')); },
  install: async () => { const e = window.installEvent; if (e) { window.installEvent = null; e.prompt(); $('#installButton').hidden = true; } },
  chem: b => { const f = C.cloud.friends.find(x => x.uid === b.dataset.uid), p = S.state.profile, name = f.name || t('someone'); if (!p.type) return go('quiz'); open(`<h2 id="dialogTitle">${t('chemWith', { name: V.esc(name) })}</h2>${V.chemCard({ axes: p.axes, el: p.birth ? stemElement(pillars(p.birth, p.time, p.zone).day[0]) : -1 }, { axes: f.axes, el: ELEMENTS.indexOf(f.el) }, name)}`); },
  poke: async b => { const f = C.cloud.friends.find(x => x.uid === b.dataset.uid), el = ELEMENTS[S.reading().top]; b.disabled = true; try { await C.poke(f.uid, el); toast(t('sentEnergy', { name: f.name || t('someone'), x: L.elements[el] })); } catch (e) { console.warn(e.code); b.disabled = false; toast(t('cloudOff')); } },
  unfriend: b => { const f = C.cloud.friends.find(x => x.uid === b.dataset.uid); open(V.confirmBox(t('removeAsk', { name: V.esc(f.name || t('someone')) }), t('removeFriend'), 'unfriend-yes', true)); body.querySelector('[data-action=unfriend-yes]').dataset.link = f.link; },
  'unfriend-yes': async b => { dialog.close(); try { await C.unfriend(b.dataset.link); } catch { toast(t('cloudOff')); } },
  'year-more': b => { const box = document.getElementById(`yearDetail-${b.dataset.month}`); if (!box) return; const open = box.hidden; box.hidden = !open; b.setAttribute('aria-expanded', String(open)); b.innerHTML = `${t(open ? 'yearLess' : 'yearMore')} <span aria-hidden="true">${open ? '▴' : '▾'}</span>`; },
  'report-buy': () => open(V.reportBox()), 'report-reserve': b => reserveReport(b), 'ai-full': () => aiFullReport(),
  'ai-spread': aiSpread, 'share-spread': () => share(t('spreadShare', { n: spread.n, cards: spread.cards.map(c => L.tarot[c][0]).join(', ') }), M.typeLink('', 'tarot')),
  'more-days': () => { arch.n += 20; repaint(); }, forget: b => { open(V.confirmBox(t('removeOneAsk'), t('removeOne'), 'forget-yes', true)); Object.assign(body.querySelector('[data-action=forget-yes]').dataset, { date: b.dataset.date, list: b.dataset.list, id: b.dataset.id }); },
  'forget-yes': b => { const { date, list, id } = b.dataset; dialog.close(); S.forget(date, list, list === 'dreams' ? +id : id); repaint(); },
  'month-prev': () => month(-1), 'month-next': () => month(1), ai: b => ai(b.dataset.kind),
  'photo-measure': b => measurePhoto(b.dataset.kind), 'photo-again': b => { const k = b.dataset.kind; photos[k] = { status: 'idle' }; paint(); $('#photoBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
};
const meetUrl = () => `${location.origin}/#meet/${W.meetCode()}`;
function month(n) { const [y, m] = view.month.split('-').map(Number), d = new Date(Date.UTC(y, m - 1 + n, 1)); view.month = d.toISOString().slice(0, 7); paint(); }
document.addEventListener('click', e => {
  if (e.target === dialog) return dialog.close(); const b = e.target.closest('button'); if (!b) { if (e.target.closest('.menu-grid a')) dialog.close(); return; } const d = b.dataset;
  if (d.care) return Q.act(d.care, b, { made: x => showMade(x, `TODAYLUCK_word_${S.today()}.png`, t('caKept')) }); if (d.quest) return quest?.act(d.quest); if (d.recap) return recap?.act(d.recap, b);
  if (d.tb === 'make') { b.disabled = true; return B.make().then(c => go(`table/${c}`)).catch(x => { console.warn('table', x.code || x.message); b.disabled = false; toast(t('cloudOff')); }); } if (d.tb) return table?.act(d.tb, b);
  if (d.action) return actions[d.action]?.(b); if (d.route) return go(d.route); if (d.band) return band(d.band); if (d.pick) return pickSignal(d.pick); if (d.answer) return answer(+d.answer);
  if (d.topic) { topic = +d.topic; const y = scrollY; paint(); return scrollTo({ top: y, behavior: 'instant' }); } if (d.tab) { Object.assign(arch, { tab: d.tab, n: 10 }); arch.open.clear(); return repaint(); }
  if (d.mood) { const f = b.closest('.mood-form'), date = f.dataset.date; celebrate(S.setDay(date, { mood: +d.mood })); if (date === S.today()) { f.note.placeholder = V.moodHint(+d.mood); Q.refresh(); } return reply(b, V.moodReply(date), { n: 3 + +d.mood * 2, glyph: V.MOOD[d.mood - 1], up: +d.mood > 2 }); }
  if (d.sheetMood) { const f = b.closest('#moodSheetForm'); f?.querySelectorAll('[data-sheet-mood]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); return; }
  if (d.q) { S.setDay(S.today(), { q: d.q }); return reply(b, V.questionReply(), { n: 16, colors: ['#c8ff2e', '#f45f53', '#243ed3', '#f3b33d'] }); }
  if (d.sky) { skyTab = d.sky; const y = scrollY; paint(); return scrollTo({ top: y, behavior: 'instant' }); } if (d.person) { const x = K.find(d.person); return x && open(K.personBox(x)); }
  if (d.day) { view.day = d.day; openMoodSheet(d.day); return; }
  if (d.atlas) { const [k, i, v] = d.atlas.split(':'); S.state[k][i] = +v; S.touch(); const y = scrollY; paint(); scrollTo({ top: y, behavior: 'instant' }); return; }
  if (d.dream) { const i = +d.dream, h = new Set(rep.hits || []); h.has(i) ? h.delete(i) : h.add(i); dream($('#dreamForm textarea').value, [...h]); }
});
document.addEventListener('toggle', e => { const x = e.target; if (x.classList?.contains('photo-atlas')) { rep.atlasOpen = x.open; return; } const d = x.dataset?.kept; if (!d || !arch) return; if (!x.open) arch.open.delete(d); else { arch.open.add(d); if (!x.querySelector('.log')) x.insertAdjacentHTML('beforeend', V.dayLog(d, arch.tab)); } }, true);
document.addEventListener('change', async e => {
  const x = e.target; if (x.dataset?.photo) { const f = x.files?.[0]; x.value = ''; if (f) await pickPhoto(x.dataset.photo, f); return; } if (x.id === 'langSelect' || x.id === 'langTop') await switchLang(x.value); else if (x.id === 'yearSelect') { rep.year = +x.value; paint(); }
  else if (x.name === 'area') x.form.place.innerHTML = K.towns(x.value);
  else if (x.name === 'note' && x.closest('.mood-form')) { S.setDay(x.closest('.mood-form').dataset.date, { note: x.value.trim().slice(0, 120) }); toast(t('noteKept')); }
});
document.addEventListener('dragover', e => { const z = e.target.closest?.('.photo-drop'); if (z) { e.preventDefault(); z.classList.add('over'); } });
document.addEventListener('dragleave', e => { const z = e.target.closest?.('.photo-drop'); if (z) z.classList.remove('over'); });
document.addEventListener('drop', e => { const z = e.target.closest?.('.photo-drop'); if (!z) return; e.preventDefault(); z.classList.remove('over'); const f = e.dataTransfer?.files?.[0], kind = z.closest('.photo-box')?.dataset.kind; if (f && kind) pickPhoto(kind, f); });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, d = new FormData(f);
  if (f.id === 'moodSheetForm') return saveMoodSheet();
  if (f.classList.contains('mood-form')) return f.note.blur();
  if (f.id === 'answerStart') { const nick = d.get('name').trim(), rel = d.get('rel'); if (!nick) { f.name.focus(); return toast(t('rlNeedNick')); } if (!Object.hasOwn(RELS, rel || '')) return toast(t('rlNeedRel')); quiz = newQuiz(true); quiz.name = nick; quiz.rel = rel; paint(); return scrollTo(0, 0); }
  if (f.id === 'placeForm') { const on = !!d.get('on'); setSky({ p: d.get('place'), on, job: !!d.get('job') }); if (route === 'start') { toast(t('placeSaved')); return flow.placed(); } dialog.close(); toast(t('placeSaved')); paint(); if (on && !C.member()) auth(false); return; }
  if (f.id === 'profileForm') { const birth = d.get('birth') || ''; if (birth && (!S.DATE.test(birth) || birth > S.today() || birth < '1900-01-01')) return toast(t('badDate')); const type = d.get('type') || '', patch = { name: d.get('name').trim().slice(0, 20), birth, time: birth ? d.get('time') || '' : '', zone: d.get('zone'), job: d.get('job') || '' }; if (type !== S.state.profile.type) Object.assign(patch, { type, axes: axesFromType(type) }); S.setProfile(patch); C.renameInvite(); dialog.close(); toast(t('saved')); return V.RITUALS.includes(route) && active?.done ? null : render(); }
  if (f.id === 'compatForm') { const p = S.state.profile, mine = d.get('mine'), other = d.get('other'), birth = d.get('birth'); if (!mine || !other) return toast(t('theirType')); rep = { other, birth, html: V.chemCard({ axes: mine === p.type ? p.axes : axesFromType(mine), el: p.birth ? stemElement(pillars(p.birth, p.time, p.zone).day[0]) : -1 }, { axes: axesFromType(other), el: birth ? stemElement(pillars(birth, '', p.zone).day[0]) : -1 }, t('you')) }; $('#compatResult').innerHTML = rep.html; $('#compatResult').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (f.id === 'tbSit') return table?.enter(f);
  if (f.id === 'charmOwn') { const x = d.get('text').trim().slice(0, 14); if (!x) { f.text.focus(); return toast(t('cmOwnNeed')); } S.forget(S.today(), 'charms', 'own'); ownDraft = x; return go('charm/own'); }
  if (f.id === 'dreamForm') { const x = d.get('text').trim(); if (x) dream(x); }
});
addEventListener('hashchange', render);
dialog.addEventListener('close', () => { if (!dialog.classList.contains('sheet')) return; dialog.classList.remove('sheet'); if (route === 'records') repaint(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.installEvent = e; const b = $('#installButton'); if (b) b.hidden = false; });
let shown = S.today(); setInterval(() => { if (S.today() !== shown && !active?.running && !busy) { shown = S.today(); if (route === 'home' || V.RITUALS.includes(route)) render(); } }, 30000);

// ---------------------------------------------------------------- start
C.onCloud(() => { header(); const line = $('#syncLine'); if (line && C.member()) line.textContent = { synced: t('synced'), syncing: t('syncing'), offline: t('offline') }[C.cloud.status] || ''; if (C.cloud.status !== 'syncing') { repaint(); if (['home', 'sky'].includes(route) && C.member() && C.cloud.sky && Date.now() - giftsAt > 60000) loadSky(); } });
S.onChange(() => { if (route === 'home' || route === 'mypage') RT.refresh(); });
await setLang(detect(), false);
{ const q = new URLSearchParams(location.search).get('q'); if (q) { const sr = SEO.searchRoute(q); if (sr) { const u = new URL(location.href); u.searchParams.delete('q'); u.hash = sr; history.replaceState(history.state, '', u); } } }
V.rollHero();
shell(); render();
if (C.cloud.on) { const start = () => C.init().then(() => { if (C.member()) C.loadFriends().then(celebrate).catch(() => {}); }).catch(() => {}); if (S.state.uid) start(); else (window.requestIdleCallback || setTimeout)(start, { timeout: 4000 }); }
if (!['localhost', '127.0.0.1'].includes(location.hostname)) { fetch('/api/reading').then(r => r.json()).then(j => { window.aiReady = j.ready === true; if (window.aiReady && route.startsWith('report/')) repaint(); }).catch(() => {}); navigator.serviceWorker?.register('/sw.js').catch(() => {}); }

// Per-view search metadata: title, meta description/keywords, WebPage + FAQPage JSON-LD, and a collapsible guide.
// Content lives in locales/seo-{ko,en,ja,zh}.js so every feature has a natural heading, keywords and FAQs in 4 languages.
import { L, lang } from './i18n.js';
import { letters } from './engine.js';
import { detailOf, typeUrlFor, fillText } from './detail64.js';

export const SITE = 'https://todayluck.kr';
const LANG_TAG = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-Hans' };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PAGE_ROUTE = { home: 'home', draw: 'draw', frequency: 'frequency', cookie: 'cookie', tarot: 'tarot', spread2: 'spread/2', spread3: 'spread/3', numbers: 'numbers', 'report/saju': 'report/saju', 'report/job': 'report/job', 'report/compat': 'report/compat', 'report/year': 'report/year', 'report/palm': 'report/palm', 'report/face': 'report/face', 'report/dream': 'report/dream', 'report/full': 'report/full', rarity: 'rarity', quiz: 'quiz', quizDaily: 'quiz/daily', quizCore: 'quiz/core', quizDeep: 'quiz/deep', quizResult: 'quiz/result', love: 'love', type: 'me', me: 'me', friends: 'friends', records: 'records', mypage: 'mypage', charm: 'charm', charmItem: 'charm', shop: 'shop', table: 'table', quest: 'quest', recap: 'recap', sky: 'sky', start: 'start', meet: 'meet', invite: 'friends' };

/** Normalise any hash route to a guide key. */
export function keyOf(route) {
  if (!route || route === 'home') return 'home';
  const list = ['draw', 'frequency', 'cookie', 'tarot', 'numbers', 'rarity', 'charm', 'shop', 'table', 'quest', 'recap', 'sky', 'start', 'me', 'friends', 'records', 'mypage', 'quiz', 'love'];
  if (list.includes(route)) return route;
  const [a, b] = route.split('/');
  if (a === 'report') return `report/${b}`;
  if (a === 'love') return 'love';
  if (a === 'spread') return b === '3' ? 'spread3' : 'spread2';
  if (a === 'quiz') return 'quiz' + b.charAt(0).toUpperCase() + b.slice(1);
  if (a === 'test') return 'love';
  if (a === 'type') return 'type';
  if (a === 'charm' || a === 'gift') return b === 'own' ? 'charm' : 'charmItem';
  if (a === 'i') return 'invite';
  if (a === 'table') return 'table';
  if (a === 'meet') return 'meet';
  return 'home';
}

function varsFor(route) {
  const [a, b] = route.split('/');
  if (a === 'type' && L.types[b]) return { type: b, name: L.types[b][0], lead: L.types[b][1], mbti: letters(b) };
  if ((a === 'charm' || a === 'gift') && L.charm.items[b]) { const x = L.charm.items[b]; return { name: x[0], line: x[1], use: x[2], small: x[3] }; }
  return {};
}
const fillStr = (s, vars) => typeof s === 'string' ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
const fillGuide = (g, vars) => (g || []).map(it => Array.isArray(it) ? [fillStr(it[0], vars), fillStr(it[1], vars)] : fillStr(it, vars));
const fillPage = (p, vars) => ({ ...p, title: fillStr(p.title, vars), desc: fillStr(p.desc, vars), keywords: p.keywords.map(k => fillStr(k, vars)), heading: fillStr(p.heading, vars), lead: fillStr(p.lead, vars), guide: fillGuide(p.guide, vars), faqs: p.faqs.map(([q, a]) => [fillStr(q, vars), fillStr(a, vars)]) });

/** Resolved guide data for a route, or null when the locale has no SEO module. */
export function dataFor(route) {
  const seo = L?.seo; if (!seo?.pages) return null;
  const key = keyOf(route), raw = seo.pages[key] || seo.pages.home;
  return raw ? { key, ...fillPage(raw, varsFor(route)) } : null;
}

export function pageUrl(route) {
  const base = lang === 'ko' ? `${SITE}/` : `${SITE}/?l=${lang}`;
  return route && route !== 'home' ? `${base}#${route}` : base;
}

function setMeta(attr, key, content) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.append(el); }
  el.setAttribute('content', content);
}
function setLink(selector, attrs) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(selector);
  if (!el) { el = document.createElement('link'); el.setAttribute('rel', 'canonical'); document.head.append(el); }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
}

/** All FAQ questions as schema.org Question objects. */
const questions = faqs => faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }));

export function routeLd(data, url, route) {
  const tag = LANG_TAG[lang] || 'ko-KR', ui = L.seo.ui;
  const graph = [
    { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: data.title, description: data.desc, inLanguage: tag,
      isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${SITE}/#app` }, keywords: data.keywords.join(', '),
      primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/daily-play/assets/og/today.jpg` } },
    { '@type': 'FAQPage', '@id': `${url}#faq`, isPartOf: { '@id': `${url}#webpage` }, mainEntity: questions(data.faqs) },
  ];
  if (route && route !== 'home') graph.push({ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
    { '@type': 'ListItem', position: 1, name: ui.siteName, item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name: data.title.split(' — ')[0].split(' | ')[0], item: url },
  ] });
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** The collapsible page guide rendered at the bottom of every view: summary → mini guide → practical Q&A → keyword tags. */
export function guideHtml(data) {
  const ui = L.seo.ui, guide = data.guide || [];
  return `<details class="seo-guide">
    <summary><b>${esc(ui.guideLabel)}</b><em>${esc(ui.open)}</em></summary>
    <div class="seo-body">
      <h2>${esc(data.heading)}</h2>
      <p class="seo-lead">${esc(data.lead)}</p>
      ${guide.length ? `<section class="seo-mini" aria-label="${esc(ui.guideTitle)}">
        <h3 class="seo-h3">${esc(ui.guideTitle)}</h3>
        <ul class="seo-points">${guide.map(it => Array.isArray(it) ? `<li><b>${esc(it[0])}</b><span>${esc(it[1])}</span></li>` : `<li><span>${esc(it)}</span></li>`).join('')}</ul>
      </section>` : ''}
      <h3 class="seo-h3">${esc(ui.faqTitle)} <small>${data.faqs.length}</small></h3>
      <div class="seo-faq">${data.faqs.map(([q, a]) => `<details class="seo-q"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
      <h3 class="seo-h3 seo-tags-title">${esc(ui.keywordsTitle)}</h3>
      <ul class="seo-tags" aria-label="${esc(ui.keywordsTitle)}">${data.keywords.map(k => `<li>#${esc(k.replace(/\s+/g, ''))}</li>`).join('')}</ul>
    </div>
  </details>`;
}

/** Alternate-language links under <head> while a page is shown. `code` switches them to one 64-type page. */
function setAlternates(code) {
  if (typeof document === 'undefined') return;
  const map = code ? { ko: [code, 'ko'], en: [code, 'en'], ja: [code, 'ja'], 'zh-Hans': [code, 'zh'], 'x-default': [code, 'ko'] }
    : { ko: ['', 'ko'], en: ['', 'en'], ja: ['', 'ja'], 'zh-Hans': ['', 'zh'], 'x-default': ['', ''] };
  for (const [hl, [c, l]] of Object.entries(map)) {
    const el = document.head.querySelector(`link[rel="alternate"][hreflang="${hl}"]`);
    if (el) el.setAttribute('href', c ? typeUrlFor(c, l, SITE) : (l ? `${SITE}/?l=${l}` : `${SITE}/`));
  }
}

/** Per-type page data (title, description, keywords, FAQs, canonical URL) for one 64-type code. */
export function typeDataFor(code) {
  const rarity = L?.rarity, info = detailOf(code, rarity); if (!info) return null;
  const ui = rarity.detail.ui, vars = { code: info.code, nick: info.nick, mbti: info.mbti, name: L.types?.[info.id]?.[0] || info.id, rank: info.rank, tier: info.tierName };
  return { code: info.code, info, title: fillText(ui.metaTitle, vars), desc: fillText(ui.metaDesc, vars), keywords: ui.metaKeywords.map(k => fillText(k, vars)), faqs: info.faqs, url: typeUrlFor(code, lang, SITE) };
}

function typeLd(data) {
  const tag = LANG_TAG[lang] || 'ko-KR', info = data.info, url = data.url;
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: data.title, description: data.desc, inLanguage: tag,
      isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${SITE}/#app` },
      primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/daily-play/assets/vibe/${info.id}.webp` } },
    { '@type': 'FAQPage', '@id': `${url}#faq`, isPartOf: { '@id': `${url}#webpage` }, mainEntity: questions(data.faqs) },
    { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
      { '@type': 'ListItem', position: 1, name: L.seo.ui.siteName, item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: L.rarity.ui.rarityTitle, item: pageUrl('rarity') },
      { '@type': 'ListItem', position: 3, name: `${info.code} ${info.nick}`, item: url },
    ] },
  ] };
}

/** Title, meta, og/twitter, canonical, alternates and WebPage/FAQPage JSON-LD for one 64-type detail view. */
export function applyType(code) {
  const data = typeDataFor(code); if (!data || typeof document === 'undefined') return false;
  const tag = LANG_TAG[lang] || 'ko-KR';
  document.title = data.title;
  setMeta('name', 'description', data.desc);
  setMeta('name', 'keywords', data.keywords.join(', '));
  setMeta('property', 'og:title', data.title);
  setMeta('property', 'og:description', data.desc);
  setMeta('property', 'og:url', data.url);
  setMeta('property', 'og:locale', tag.replace('-', '_'));
  setMeta('name', 'twitter:title', data.title);
  setMeta('name', 'twitter:description', data.desc);
  setLink('link[rel="canonical"]', { href: data.url });
  setAlternates(code);
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
  let ld = document.getElementById('route-ldjson');
  if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'route-ldjson'; document.head.append(ld); }
  ld.textContent = JSON.stringify(typeLd(data));
  return true;
}

/** Update title, meta tags, JSON-LD and the guide container for the current route. Returns true when SEO data exists.
 *  Pass a 64-type code with route 'rarity' to describe one type instead of the whole ranking. */
export function apply(route, typeCode) {
  if (route === 'rarity' && typeCode) return applyType(typeCode);
  const data = dataFor(route); if (!data || typeof document === 'undefined') return false;
  const url = pageUrl(route), tag = LANG_TAG[lang] || 'ko-KR';
  document.title = data.title;
  setMeta('name', 'description', data.desc);
  setMeta('name', 'keywords', data.keywords.join(', '));
  setMeta('property', 'og:title', data.title);
  setMeta('property', 'og:description', data.desc);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:locale', tag.replace('-', '_'));
  setMeta('name', 'twitter:title', data.title);
  setMeta('name', 'twitter:description', data.desc);
  setLink('link[rel="canonical"]', { href: url });
  setAlternates('');
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
  let ld = document.getElementById('route-ldjson');
  if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'route-ldjson'; document.head.append(ld); }
  ld.textContent = JSON.stringify(routeLd(data, url, route));
  let box = document.getElementById('seoGuide');
  if (box) {
    const prev = box.querySelector('details.seo-guide'), wasOpen = !!prev?.open;
    const openQ = prev ? [...prev.querySelectorAll('.seo-q')].map((d, i) => d.open ? i : -1).filter(i => i >= 0) : [];
    box.setAttribute('aria-label', L.seo.ui.guideLabel); box.innerHTML = guideHtml(data);
    const now = box.querySelector('details.seo-guide'); if (now && wasOpen) now.open = true;
    box.querySelectorAll('.seo-q').forEach((d, i) => { if (openQ.includes(i)) d.open = true; });
  }
  return true;
}

/** Common short queries → route, so the WebSite SearchAction lands on the obvious feature. */
const ALIAS = {
  ko: { '타로': 'tarot', '타로카드': 'tarot', '손금': 'report/palm', '관상': 'report/face', '사주': 'report/saju', '사주오행': 'report/saju', '오행': 'report/saju', '궁합': 'report/compat', '포춘쿠키': 'cookie', '쿠키': 'cookie', '운세': 'home', '오늘의운세': 'home', '행운번호': 'numbers', '로또': 'numbers', '주파수': 'frequency', '꿈': 'report/dream', '꿈해몽': 'report/dream', '연애': 'love', '연애온도': 'love', '연애테스트': 'love', '연애성향': 'love', '연애성향카드': 'love', '연애학자': 'love', 'mbti': 'rarity', '64유형': 'rarity', '희귀도': 'rarity', '성격검사': 'quiz', '부적': 'charm', '패션부적': 'shop', '상점': 'shop', '직업': 'report/job', '적성': 'report/job', '올해의흐름': 'report/year', '월별운세': 'report/year', '테이블': 'table', '퀘스트': 'quest', '기운지도': 'sky', '루틴': 'mypage', '종합리포트': 'report/full', 'ai리포트': 'report/full', '종합분석': 'report/full', '리포트': 'report/full' },
  en: { 'tarot': 'tarot', 'palm': 'report/palm', 'palmreading': 'report/palm', 'face': 'report/face', 'facereading': 'report/face', 'saju': 'report/saju', 'elements': 'report/saju', 'compatibility': 'report/compat', 'chemistry': 'report/compat', 'cookie': 'cookie', 'fortunecookie': 'cookie', 'fortune': 'home', 'lucky': 'numbers', 'lucky numbers': 'numbers', 'numbers': 'numbers', 'frequency': 'frequency', 'dream': 'report/dream', 'dreamreading': 'report/dream', 'love': 'love', 'lovetemperature': 'love', 'lovetest': 'love', 'lovestyle': 'love', 'mbti': 'rarity', '64': 'rarity', 'rarity': 'rarity', 'personality': 'quiz', 'charm': 'charm', 'fashioncharm': 'shop', 'shop': 'shop', 'career': 'report/job', 'job': 'report/job', 'year': 'report/year', 'table': 'table', 'quest': 'quest', 'map': 'sky', 'report': 'report/full', 'aireport': 'report/full', 'fullreport': 'report/full', 'full reading': 'report/full' },
  ja: { 'タロット': 'tarot', '手相': 'report/palm', 'ai手相': 'report/palm', '人相': 'report/face', 'ai人相': 'report/face', '四柱推命': 'report/saju', '四柱': 'report/saju', '五行': 'report/saju', '相性': 'report/compat', 'フォーチュンクッキー': 'cookie', 'クッキー': 'cookie', '運勢': 'home', 'ラッキーナンバー': 'numbers', '周波数': 'frequency', '夢占い': 'report/dream', '夢': 'report/dream', '恋愛': 'love', '恋愛温度': 'love', '恋愛テスト': 'love', '恋愛タイプ': 'love', 'mbti': 'rarity', '64タイプ': 'rarity', '希少度': 'rarity', '性格検査': 'quiz', 'お守り': 'charm', 'ファッションお守り': 'shop', 'ショップ': 'shop', '仕事': 'report/job', '適性': 'report/job', '一年の流れ': 'report/year', 'テーブル': 'table', 'クエスト': 'quest', 'マップ': 'sky', '総合レポート': 'report/full', 'aiレポート': 'report/full', 'レポート': 'report/full' },
  zh: { '塔罗': 'tarot', '手相': 'report/palm', 'ai手相': 'report/palm', '面相': 'report/face', 'ai面相': 'report/face', '四柱': 'report/saju', '五行': 'report/saju', '四柱五行': 'report/saju', '合盘': 'report/compat', '幸运饼干': 'cookie', '饼干': 'cookie', '运势': 'home', '今日运势': 'home', '幸运数字': 'numbers', '频率': 'frequency', '解梦': 'report/dream', '梦': 'report/dream', '恋爱': 'love', '恋爱温度': 'love', '恋爱测试': 'love', '恋爱类型': 'love', 'mbti': 'rarity', '64型': 'rarity', '稀有度': 'rarity', '性格测试': 'quiz', '护身符': 'charm', '时尚护身符': 'shop', '商店': 'shop', '职业': 'report/job', '倾向': 'report/job', '一年流势': 'report/year', '五行桌': 'table', '任务': 'quest', '地图': 'sky', '综合报告': 'report/full', 'ai报告': 'report/full', '报告': 'report/full' },
};

/** Tiny keyword search that backs the WebSite SearchAction (?q=): returns the best matching hash route. */
export function searchRoute(query) {
  const raw = String(query || '').trim().toLowerCase(), squeezed = raw.replace(/\s+/g, ''); if (raw.length < 2) return '';
  const alias = ALIAS[lang]?.[raw] || ALIAS[lang]?.[squeezed]; if (alias) return alias;
  const seo = L?.seo?.pages; if (!seo) return '';
  let best = '', score = 0;
  for (const [key, p] of Object.entries(seo)) {
    if (key === 'type' || key === 'charmItem') continue;
    let s = 0;
    for (const k of p.keywords) { const w = k.toLowerCase(); if (w === raw) s += 12; else if (raw.includes(w) || w.includes(raw)) s += 2; }
    const title = p.title.toLowerCase(), head = p.heading.toLowerCase();
    if (title.startsWith(raw)) s += 14; else if (title.includes(raw)) s += 9;
    if (head.includes(raw)) s += 4;
    if (p.lead.toLowerCase().includes(raw)) s += 1;
    for (const [fq, fa] of p.faqs) if ((fq + ' ' + fa).toLowerCase().includes(raw)) s += 1;
    if (s > score) { score = s; best = key; }
  }
  return score >= 3 ? (PAGE_ROUTE[best] || 'home') : '';
}

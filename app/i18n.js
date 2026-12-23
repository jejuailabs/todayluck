import { letters, nuance, typeFromAxes, TYPE_IDS } from './engine.js';
export const LANGS = { ko: '한국어', en: 'English', ja: '日本語', zh: '简体中文' };
const KEY = 'todayluck-lang';
export let lang = 'ko';
/** The loaded locale: L.ui for interface strings, the rest is reading content. */
export let L = null;

export function detect() {
  const q = new URLSearchParams(location.search).get('l');
  let saved = ''; try { saved = localStorage.getItem(KEY) || ''; } catch {}
  for (const x of [q, saved, ...(navigator.languages || [navigator.language])]) { const c = String(x || '').toLowerCase().slice(0, 2); if (LANGS[c]) return c; }
  return 'en';
}
export async function setLang(next, remember = true) {
  const code = LANGS[next] ? next : 'en';
  L = (await import(`./locales/${code}.js`)).default; lang = code;
  document.documentElement.lang = code === 'zh' ? 'zh-Hans' : code;
  if (remember) try { localStorage.setItem(KEY, code); } catch {}
  return code;
}
/** Interface text with {placeholders}. Values are inserted as given; escape them first when they go into HTML. */
export function t(key, vars) { let s = L.ui[key] ?? L.check.ui[key] ?? L.react.ui[key] ?? L.sky.ui[key] ?? L.flow.ui[key] ?? L.peer.ui[key] ?? L.charm.ui[key] ?? L.table.ui[key] ?? L.care.ui[key] ?? L.recap.ui[key] ?? L.more.ui[key] ?? L.rarity?.ui[key] ?? L.yearDetail?.ui[key] ?? L.report?.ui[key] ?? L.love?.ui[key]; if (s === undefined) return key; if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m); return s; }
const locale = () => ({ ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN' }[lang]);
export function fmtDate(date, options = { month: 'long', day: 'numeric', weekday: 'short' }) { return new Intl.DateTimeFormat(locale(), { ...options, timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z')); }
const EL_HANJA = ['木', '火', '土', '金', '水'], EL_KEYS = ['wood', 'fire', 'earth', 'metal', 'water'];
/** Element name with its character: "나무(木)", "Wood (木)"; Japanese and Chinese names are the character already. */
export const elName = i => { const x = L.elements[EL_KEYS[i]]; return lang === 'ko' ? `${x}(${EL_HANJA[i]})` : lang === 'en' ? `${x} (${EL_HANJA[i]})` : x; };
export const typeName = id => id && L.types[id] ? L.types[id][0] : '';
export const typeFull = id => id && L.types[id] ? `${id} · ${L.types[id][0]} (${letters(id)})` : t('unset');
/** "ENTP · Flash of Lightning" */
export const named = id => id && L.types[id] ? `${letters(id)} · ${L.types[id][0]}` : '';
/** "Warm-hearted ENTP": a trait near the middle colours the word, otherwise the type has its own. */
export function coded(id, axes) { const n = nuance(axes), gap = lang === 'ko' || lang === 'en' ? ' ' : ''; return `${n && typeFromAxes(axes, id) === id ? L.check.nuance[n.axis * 2 + n.side] : L.check.epithet[TYPE_IDS.indexOf(id)]}${gap}${letters(id)}`; }

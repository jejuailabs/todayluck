// Pure helpers for the 64-type detail modal, its per-type meta and JSON-LD. No DOM.
// Wording lives in locales/rarity-detail-{ko,en,ja,zh}.js; RANK order comes from types64.js.
import { RANK, TIERS } from './types64.js';

/** A fitting partner flips both detail letters: Decisive↔Reviewing and Open-hearted↔Reserved. */
export const COMPLEMENT_SUB = { AH: 'OC', AC: 'OH', OH: 'AC', OC: 'AH' };
/** Which two of the four base strengths each detail combination shows. */
const STRENGTH_PAIR = { AH: [0, 1], AC: [0, 2], OH: [1, 3], OC: [2, 3] };

const BY_CODE = Object.fromEntries(RANK.map(x => [x.code, x]));
const BY_MBTI = Object.fromEntries(RANK.map(x => [x.mbti, x.id]));
export const typeById = id => RANK.find(x => x.id === id) || null;
export const idForMbti = mbti => BY_MBTI[mbti] || '';
export const isTypeCode = code => typeof code === 'string' && Object.hasOwn(BY_CODE, code);

const fill = (s, vars) => String(s ?? '').replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
export const fillText = fill;

/** 'ENFP-O-C' → 'ENFP-O-C 따뜻한 탐험가' (code + nickname in the current language). */
export function matchLabel(code, rarity) {
  const x = BY_CODE[code]; if (!x) return code;
  return `${code} ${rarity.combos[x.sub][0]}`;
}

/** Everything the detail modal shows for one 64-type code, or null when the code/locale is missing. */
export function detailOf(code, rarity) {
  const x = isTypeCode(code) ? BY_CODE[code] : null, d = rarity?.detail;
  if (!x || !d?.base?.[x.id] || !d?.sub?.[x.sub]) return null;
  const base = d.base[x.id], sub = d.sub[x.sub], pair = STRENGTH_PAIR[x.sub], cs = COMPLEMENT_SUB[x.sub];
  const info = {
    code, rank: x.rank, tier: x.tier, tierName: rarity.tiers[x.tier], tierColor: TIERS[x.tier].color,
    mbti: x.mbti, id: x.id, sub: x.sub, nick: rarity.combos[x.sub][0], comboLine: rarity.combos[x.sub][1],
    about: `${base.about} ${sub.about}`.trim(),
    strengths: [base.strengths[pair[0]], base.strengths[pair[1]]],
    caution: `${base.caution} ${sub.caution}`.trim(),
    work: `${base.work} ${sub.work}`.trim(),
    love: `${base.love} ${sub.love}`.trim(),
    matches: base.match.map(m => `${m}-${cs[0]}-${cs[1]}`).filter(isTypeCode),
  };
  info.faqs = faqsFor(info, rarity);
  return info;
}

/** Four type-specific Q&As — shown in the modal and emitted as FAQPage JSON-LD. */
export function faqsFor(info, rarity) {
  const ui = rarity.detail.ui;
  const vars = {
    code: info.code, nick: info.nick, rank: info.rank, tier: info.tierName,
    m1: matchLabel(info.matches[0], rarity), m2: matchLabel(info.matches[1], rarity),
    s1: info.strengths[0], s2: info.strengths[1], caution: info.caution,
  };
  return [
    [fill(ui.faqQ1, vars), info.about],
    [fill(ui.faqQ2, vars), fill(ui.faqA2, vars)],
    [fill(ui.faqQ3, vars), fill(ui.faqA3, vars)],
    [fill(ui.faqQ4, vars), fill(ui.faqA4, vars)],
  ];
}

/** Canonical address of one 64 type: https://todayluck.vercel.app/?l=ko&type=INFJ-A-C#rarity */
export const typeUrlFor = (code, lang, site) => `${site}/?l=${lang}&type=${code}#rarity`;

// The 64 detail types: the 16 usual vibes × A/O (decisive · reviewing) × H/C (expressive · reserved).
// Pure data and functions. No DOM, no locale: the words live in locales/rarity-*.js.
import { TYPE_IDS, letters } from './engine.js';

/** The four detail combinations, in display order. */
export const SUBS = ['AH', 'AC', 'OH', 'OC'];
export const isValidSub = s => /^[AO][HC]$/.test(s || '');
/** いまの16유형 id + 세부 두 글자 → 'INFJ-A-C'. Empty when either side is missing. */
export const code64 = (id, sub) => id && isValidSub(sub) && BY_MBTI[letters(id)] ? `${letters(id)}-${sub[0]}-${sub[1]}` : '';

/**
 * Rank 1 (rarest) to 64 (most common). All 64 codes appear once.
 * The top 33 follow, in the same order, the widely shared "MBTI 64유형 희귀도 랭킹" chart
 * (the chart repeats ESTP-A-C; the second copy is dropped). The chart only shows 33 different types,
 * so the other 31 are placed below them by a simple estimate (see EST_ORDER, computed from
 * P16 population shares × trait tendencies: Thinking/Judging lean A, Extraverted/Feeling lean H).
 * This is a playful estimate, not a survey — the page says so.
 */
const CHART = ['INFJ-A-C', 'INTJ-A-H', 'ENTJ-O-H', 'ENTP-O-H', 'INFP-A-C', 'INFP-A-H', 'ENFJ-A-H', 'ESTP-A-C', 'INTP-O-H', 'ISTJ-O-C', 'ENTJ-A-C',
  'ISTP-A-C', 'ENTP-A-H', 'INFJ-A-H', 'INTJ-A-C', 'INFP-O-H', 'ISFP-A-H', 'ENFP-A-H', 'INTP-O-C', 'INFJ-O-H', 'ESFJ-O-H', 'ISFJ-A-C', 'ISTP-O-C',
  'ENTP-A-C', 'ESTP-A-H', 'ISFP-O-C', 'INTP-A-H', 'ENFJ-A-C', 'ISTJ-A-H', 'ISTJ-A-C', 'ESFP-O-H', 'ENFP-O-H', 'ESTJ-A-C'];
const EST_ORDER = ['ENTJ-O-C', 'INTJ-O-H', 'INFJ-O-C', 'ENFJ-O-C', 'INTJ-O-C', 'ENTJ-A-H', 'ENTP-O-C', 'ENFJ-O-H', 'ESTP-O-C', 'INTP-A-C', 'ISTP-O-H',
  'ESTP-O-H', 'ENFP-A-C', 'ISTP-A-H', 'INFP-O-C', 'ESFP-A-C', 'ENFP-O-C', 'ESTJ-O-C', 'ESFP-O-C', 'ISFP-A-C', 'ISTJ-O-H', 'ESTJ-O-H', 'ESFJ-O-C',
  'ESFJ-A-C', 'ESFP-A-H', 'ISFP-O-H', 'ESTJ-A-H', 'ISFJ-O-C', 'ISFJ-O-H', 'ISFJ-A-H', 'ESFJ-A-H'];

const MBTI = [...new Set(TYPE_IDS.map(letters))];
const BY_MBTI = Object.fromEntries(MBTI.map(m => [m, TYPE_IDS.find(id => letters(id) === m)]));

/** Eight bands of the ladder: [from, to] rank (inclusive), colour and key for the locale's tier name (index). */
export const TIERS = [
  { from: 1, to: 4, color: '#6d4bd8' },   // 0 ultra rare
  { from: 5, to: 7, color: '#c9428f' },   // 1 a little rare
  { from: 8, to: 11, color: '#3b86e8' },  // 2 1 in 1,000
  { from: 12, to: 15, color: '#0f9d94' }, // 3 1 in 100
  { from: 16, to: 23, color: '#243ed3' }, // 4 signature
  { from: 24, to: 26, color: '#f45f53' }, // 5 fairly common
  { from: 27, to: 31, color: '#8fbe17' }, // 6 often seen
  { from: 32, to: 64, color: '#e08a2b' }, // 7 familiar
];
const tierOfRank = rank => TIERS.findIndex(t => rank >= t.from && rank <= t.to);

/** All 64, rarest first. Each: { code: 'INFJ-A-C', mbti, id: 'LAKE', sub: 'AC', rank, tier }. */
export const RANK = [...CHART, ...EST_ORDER].map((code, i) => {
  const [mbti, a, h] = code.split('-'), sub = a + h;
  return { code, mbti, id: BY_MBTI[mbti], sub, rank: i + 1, tier: tierOfRank(i + 1) };
});
const BY_CODE64 = Object.fromEntries(RANK.map((x, i) => [x.code, x]));

/** Rank card of one 64 type: { ...RANK entry } or null. */
export const rarityInfo = (id, sub) => isValidSub(sub) ? BY_CODE64[code64(id, sub)] || null : null;

/** The four detail combinations of one base vibe, rarest first. */
export const fourOf = id => SUBS.map(sub => rarityInfo(id, sub)).filter(Boolean).sort((a, b) => a.rank - b.rank);

/** Six two-way answers (0 = left / first trait, 1 = right / second trait). Q0,2,4 ask A/O; Q1,3,5 ask H/C. */
export function score64(answers) {
  const count = { A: 0, O: 0, H: 0, C: 0 };
  for (let i = 0; i < 6; i++) {
    const v = answers[i]; if (v !== 0 && v !== 1) continue;
    count[i % 2 === 0 ? (v ? 'O' : 'A') : (v ? 'C' : 'H')]++;
  }
  return (count.A >= count.O ? 'A' : 'O') + (count.H >= count.C ? 'H' : 'C');
}

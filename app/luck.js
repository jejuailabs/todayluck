// Today's luck abilities, the overall score and the sign that draws both. Pure functions: same day, same result.
import { TYPES, TYPE_COLOR, ELEMENTS, ELEMENT_COLOR, rng } from './engine.js';
export const TIERS = [0, 50, 61, 72, 84]; // lowest score of each grain: ripple, wave, silver, gold, star
export const tierOf = score => TIERS.findLastIndex(x => score >= x);
const clamp = (x, a, b) => Math.min(b, Math.max(a, Math.round(x)));

/** Five abilities in the order of the five elements, from the day's stars and energies; every finished play adds one point to the score. */
export function luck(d, plays = 0, seed = '') {
  const r = rng(`${d.date}/${seed}/luck`), s = d.stars, base = [s.body, s.love, s.money, s.work, 1.6 + r() * 3.4];
  const stats = base.map((x, i) => clamp(17 + x * 13 + (d.energy[i] - 20) * .7 + (r() - .5) * 16, 5, 99));
  const sorted = [...stats].sort((a, b) => b - a), mean = stats.reduce((a, b) => a + b, 0) / 5;
  return { stats, score: clamp((mean * .78 + sorted[0] * .3 - 69) * 1.6 + 61 + Math.min(5, plays), 1, 100), top: stats.indexOf(sorted[0]) };
}

const P = (r, deg) => [50 + r * Math.sin(deg * Math.PI / 180), 50 - r * Math.cos(deg * Math.PI / 180)].map(x => x.toFixed(1));
const arc = (r, a, b) => `M${P(r, a)}A${r} ${r} 0 0 1 ${P(r, b)}`;
/** The TODAYLUCK sign. Outer arcs: grain (1-5). Four marks: the four traits, filled = first side, open = second. Star shape: the five abilities. Middle: the strongest one. */
export function sign({ mode, stats, score }, label = '') {
  const tier = tierOf(score), color = TYPE_COLOR[mode] || '#cdbfe8', t = TYPES[mode] || 'ODHF', top = stats.indexOf(Math.max(...stats)), dark = ['#243ed3', '#141953'].includes(color), ink = dark ? '#fff' : '#141953';
  const pts = stats.flatMap((v, i) => [P(9 + v / 100 * 25, i * 72), P(9 + Math.min(v, stats[(i + 1) % 5]) / 100 * 10, i * 72 + 36)]).join(' ');
  return `<svg class="sign" viewBox="0 0 100 100" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${[0, 1, 2, 3, 4].map(i => `<path d="${arc(46.5, i * 72 + 5, i * 72 + 67)}" fill="none" stroke="${i <= tier ? (tier === 4 ? '#f0a400' : '#141953') : '#d9dce8'}" stroke-width="5" stroke-linecap="round"/>`).join('')}<circle cx="50" cy="50" r="41" fill="${color}"/>${[...t].map((c, i) => { const [x, y] = P(35.5, 45 + i * 90); return `<circle cx="${x}" cy="${y}" r="3" fill="${'ODHF'[i] === c ? ink : 'none'}" stroke="${ink}" stroke-width="1.7"/>`; }).join('')}<polygon points="${pts}" fill="${dark ? '#fff' : '#fffef6'}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="50" r="5.5" fill="${ELEMENT_COLOR[ELEMENTS[top]]}" stroke="${ink}" stroke-width="1.6"/></svg>`;
}

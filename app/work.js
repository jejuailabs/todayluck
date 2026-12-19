// Work luck and the element guide. Pure functions on the four pillars: the tables are the traditional ones, the reading is for fun.
import { pillars, stemElement, relation, addDays } from './engine.js';

/** id: [element, picture]. The element is the one tradition links to that kind of work. */
export const JOBS = { student: [0, '📚'], teach: [0, '🏫'], seek: [0, '🌱'], art: [1, '🎨'], sales: [1, '📣'], shop: [2, '🛍️'], home: [2, '🏡'], maker: [2, '🛠️'], office: [3, '🗂️'], public: [3, '⚖️'], dev: [4, '💻'], care: [4, '🩺'] };
export const ANIMAL = [...'🐭🐮🐯🐰🐲🐍🐴🐑🐵🐔🐶🐷'];

// by day stem
const NOBLE = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [3, 5]], STUDY = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
const NOBLE_HOUR = [13, 15, 17, 17, 13, 15, 13, 11, 9, 9]; // the one of the two that falls in waking hours
// by day branch, in its group of three
const MOVE = [2, 11, 8, 5], CHARM = [9, 6, 3, 0];

export const nobles = stem => ({ animals: NOBLE[stem], hour: NOBLE_HOUR[stem] });
/** Which of the four traditional work stars sit in this chart. */
export function workStars(p) {
  const [stem, branch] = p.day, all = [p.year, p.month, p.day, p.hour].filter(Boolean).map(x => x[1]), rest = [p.year, p.month, p.hour].filter(Boolean).map(x => x[1]);
  return [all.some(b => NOBLE[stem].includes(b)) && 'noble', all.includes(STUDY[stem]) && 'study', rest.includes(MOVE[branch % 4]) && 'move', rest.includes(CHARM[branch % 4]) && 'charm'].filter(Boolean);
}
/** 0 together, 1 express, 2 results, 3 duty, 4 learn */
export const workOf = (me, date) => relation(me, stemElement(pillars(date, '12:00', 'Asia/Seoul').day[0]));
export const workWeek = (me, date) => Array.from({ length: 7 }, (_, i) => ({ date: addDays(date, i), rel: workOf(me, addDays(date, i)) }));

// ---------------------------------------------------------------- today's element
export const feeder = e => (e + 4) % 5, fed = e => (e + 1) % 5;
/** Direction (index of eight, -1 is the centre) and the hours of each element. */
export const ELEMENT_DIR = [2, 4, -1, 6, 0], ELEMENT_TIME = ['05–07', '11–13', '13–15', '17–19', '21–23'];

// ---------------------------------------------------------------- the twelve constellations, simplified, in a 100 x 70 box
const S = (pts, ...lines) => ({ pts, lines });
export const STARS = [
  S([[15, 45], [45, 28], [68, 30], [80, 42]], [0, 1, 2, 3]),
  S([[10, 10], [38, 32], [47, 43], [56, 52], [64, 42], [61, 28], [90, 8], [44, 64]], [0, 1, 2, 3, 4, 5, 6], [3, 7]),
  S([[30, 8], [32, 26], [28, 44], [20, 62], [60, 10], [60, 28], [64, 46], [70, 62]], [0, 1, 2, 3], [4, 5, 6, 7], [1, 5]),
  S([[50, 36], [48, 10], [24, 62], [76, 60]], [1, 0, 2], [0, 3]),
  S([[74, 12], [64, 7], [55, 17], [57, 31], [66, 42], [24, 46], [30, 30], [8, 56]], [0, 1, 2, 3, 4, 5, 7, 6, 3], [6, 5]),
  S([[52, 64], [44, 44], [30, 32], [12, 22], [58, 34], [78, 28], [68, 10]], [0, 1, 2, 3], [1, 4, 5], [4, 6]),
  S([[50, 10], [28, 30], [72, 32], [24, 60], [70, 62]], [3, 1, 0, 2, 4], [1, 2]),
  S([[78, 8], [86, 20], [82, 33], [65, 27], [55, 37], [49, 51], [40, 61], [25, 63], [14, 55], [19, 45]], [0, 3, 4, 5, 6, 7, 8, 9], [1, 3, 2]),
  S([[30, 52], [62, 54], [57, 35], [36, 31], [46, 15], [76, 37], [86, 52], [16, 37]], [0, 1, 2, 3, 0, 7, 3, 4, 2, 5, 6, 1]),
  S([[10, 18], [24, 23], [56, 30], [90, 20], [71, 52], [44, 61]], [0, 1, 2, 3, 4, 5, 1]),
  S([[10, 32], [27, 21], [43, 26], [54, 16], [65, 26], [60, 44], [76, 58], [40, 46], [33, 64]], [0, 1, 2, 3, 4, 5, 6], [2, 7, 8]),
  S([[8, 10], [18, 22], [32, 40], [50, 62], [66, 51], [80, 42], [89, 32], [95, 43], [86, 51]], [0, 1, 2, 3, 4, 5, 6, 7, 8, 5]),
];

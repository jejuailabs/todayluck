// Rich daily reading for the #draw result: the birth animal, the star sign, tarot and the five energies.
// Pure and deterministic: the same person on the same day always gets the same words.
// The words live in locales/drawx-*.js with the same shape in every language, so the same day picks the same lines everywhere.
import { rng, ELEMENTS, stemElement, branchRelation } from './engine.js';
import { L, lang, t, typeName } from './i18n.js';
import { ELEMENT_DIR, ELEMENT_TIME, feeder } from './work.js';

const LINK_BADGE = { pair: '합', triad: '삼합', clash: '충', same: '자형·동', plain: '평' };
const SWATCH = ['#4fae5b', '#f45f53', '#e5b832', '#c8ccd4', '#243ed3'];
const TIME_KO = ['오전 5~7시', '오전 11시~오후 1시', '오후 1~3시', '오후 5~7시', '밤 9~11시'];

/** A modest lucky item for each element, per language. */
const ITEMS = {
  ko: [
    ['새싹 화분', '초록 볼펜', '나무 향 향초'],
    ['따뜻한 차 한 잔', '주황색 립밤', '작은 촛불'],
    ['따뜻한 밥 한 그릇', '노란 메모지', '베이지색 파우치'],
    ['네이비 펜', '흰 손수건', '금속 손목시계'],
    ['생수 한 병', '파란 우산', '남색 노트'],
  ],
  en: [
    ['a small green plant', 'a green pen', 'a woody scent'],
    ['a warm cup of tea', 'an orange lip balm', 'a small candle'],
    ['a warm bowl of rice', 'yellow sticky notes', 'a beige pouch'],
    ['a navy pen', 'a white handkerchief', 'a steel watch'],
    ['a bottle of water', 'a blue umbrella', 'a navy notebook'],
  ],
  ja: [
    ['小さな観葉植物', '緑のペン', '木の香りのお香'],
    ['温かいお茶', 'オレンジのリップ', '小さなキャンドル'],
    ['温かいごはん', '黄色いメモ', 'ベージュのポーチ'],
    ['紺のペン', '白いハンカチ', '金属の腕時計'],
    ['水のボトル', '青い傘', '紺のノート'],
  ],
  zh: [
    ['小绿植', '绿色笔', '木香线香'],
    ['一杯热茶', '橘色润唇膏', '小蜡烛'],
    ['热米饭', '黄色便签', '米色小包'],
    ['藏青色钢笔', '白手帕', '金属手表'],
    ['一瓶水', '蓝伞', '藏青笔记本'],
  ],
};

const pickOne = (list, r) => list[Math.min(list.length - 1, Math.floor(r() * list.length))];

function shortTime(i) {
  const [a, b] = ELEMENT_TIME[i].split('–').map(Number);
  return lang === 'ko' ? TIME_KO[i] : `${String(a).padStart(2, '0')}:00–${String(b).padStart(2, '0')}:00`;
}

const fill = (s, vars) => s.replace(/\{(\w)\}/g, (m, k) => vars[k] ?? m);

/** Everything the #draw result needs beyond the headline type. */
export function drawDetail(d) {
  const X = L.drawx, gap = lang === 'ja' || lang === 'zh' ? '' : ' ';
  const seed = [d.date, d.animal, d.sign, d.rel, d.energy.join('-'), d.tarot, d.mode].join('/');
  const born = !!d.hasBirth && d.animal >= 0 && d.sign >= 0;
  const a = d.animal >= 0 ? d.animal : d.pillar[1]; // without a birthday: today's branch as the representative animal
  const s = d.sign >= 0 ? d.sign : d.moon.sign; // and the moon's sign as the representative star sign
  const link = d.link || branchRelation(a, d.pillar[1]);
  const rA = rng(seed + '/animal'), rS = rng(seed + '/sign'), rT = rng(seed + '/tarot'), rL = rng(seed + '/luck');
  const links = L.ui.drawLinks || LINK_BADGE;
  const badge = links[link] || link;

  // ---------------------------------------------------------------- headline brief
  const dayEl = ELEMENTS[stemElement(d.pillar[0])];
  const brief = t('drawBrief', {
    an: L.animals[a], sg: L.signs[s], link: badge, el: L.elements[dayEl],
    tarot: L.tarot[d.tarot][0], kw: L.tarot[d.tarot][1], mode: `${d.mode} · ${typeName(d.mode)}`,
  });

  // ---------------------------------------------------------------- today's luck points (colour · direction · numbers · hours · item)
  const boost = feeder(d.top);
  const dirIdx = ELEMENT_DIR[boost];
  const n1 = d.numbers[Math.floor(rL() * d.numbers.length)];
  let n2 = n1; while (n2 === n1) n2 = d.numbers[Math.floor(rL() * d.numbers.length)];
  const luck = {
    element: ELEMENTS[boost],
    basis: t('drawLuckBasis', { x: L.elements[ELEMENTS[boost]] }),
    color: L.flow.colors[boost],
    swatch: SWATCH[boost],
    dir: dirIdx < 0 ? L.flow.center : L.sky.dirs[dirIdx],
    dirDeg: Math.max(0, dirIdx) * 45,
    dirIsCenter: dirIdx < 0,
    numbers: [n1, n2].sort((x, y) => x - y),
    time: shortTime(boost),
    item: pickOne(ITEMS[lang]?.[boost] || ITEMS.en[boost], rL),
  };

  // ---------------------------------------------------------------- animal sign
  const animal = {
    idx: a, name: L.animals[a], link, badge,
    sub: born ? L.links[link] : t('drawFallbackTag'),
    overall: `${pickOne(X.animalLink[link], rA)}${gap}${X.animals[a]}`,
    people: `${pickOne(X.people[link], rA)}${gap}${pickOne(X.work[d.rel], rA)}`,
    care: pickOne(X.care[link], rA),
    keyword: pickOne(X.keywords, rA),
    fallback: !born,
  };

  // ---------------------------------------------------------------- star sign
  const signEl = s % 4;
  const sign = {
    idx: s, name: L.signs[s],
    moonPhase: L.moon[d.moon.index], moonSign: L.signs[d.moon.sign],
    sub: born ? L.moonEl[signEl] : `${t('drawFallbackTag')}${gap}${L.moonEl[signEl]}`,
    flow: `${X.moon[d.moon.index]}${gap}${X.signs[s]}`,
    focus: pickOne(X.focus[signEl], rS),
    care: pickOne(X.signCare[signEl], rS),
    fallback: !born,
  };

  // ---------------------------------------------------------------- tarot & five energies
  const tarotName = L.tarot[d.tarot][0], tarotKw = L.tarot[d.tarot][1];
  const topName = L.elements[ELEMENTS[d.top]], lackName = L.elements[ELEMENTS[d.lack]];
  const tarot = {
    n: d.tarot, name: tarotName, keyword: tarotKw, advice: L.tarot[d.tarot][2],
    extra: fill(pickOne(X.tarot, rT), { n: tarotName, k: tarotKw }),
    energyTop: t('energyTop', { x: topName }),
    energyLack: t('energyLack', { x: lackName }),
    lackTip: L.elementTip[ELEMENTS[d.lack]],
    topName, lackName,
  };

  return { born, a, s, link, badge, brief, luck, animal, sign, tarot, dayEl };
}

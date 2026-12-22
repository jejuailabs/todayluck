// Rich daily reading for the #draw result: the birth animal, the star sign, tarot and the five energies.
// Pure and deterministic: the same person on the same day always gets the same words.
// Korean carries the full editorial reading; other languages fall back to the localized tables they already have.
import { rng, ELEMENTS, stemElement, branchRelation } from './engine.js';
import { L, lang, t, typeName } from './i18n.js';
import { ELEMENT_DIR, ELEMENT_TIME, feeder } from './work.js';

const SIGN_EL = ['불', '흙', '바람', '물']; // sign % 4: Aries fire, Taurus earth, Gemini air, Cancer water …
const LINK_BADGE = { pair: '합', triad: '삼합', clash: '충', same: '자형·동', plain: '평' };
const SWATCH = ['#4fae5b', '#f45f53', '#e5b832', '#c8ccd4', '#243ed3'];
const TIME_KO = ['오전 5~7시', '오전 11시~오후 1시', '오후 1~3시', '오후 5~7시', '밤 9~11시'];

/** One sentence for each of the twelve birth animals. */
const ANIMALS = [
  '타고난 쥐띠의 결은 작은 기회를 먼저 알아채는 촉이에요.',
  '타고난 소띠의 결은 천천히 가도 끝까지 해내는 꾸준함이에요.',
  '타고난 호랑이띠의 결은 한번 정하면 밀고 나가는 결단이에요.',
  '타고난 토끼띠의 결은 사람의 마음을 부드럽게 살피는 눈치예요.',
  '타고난 용띠의 결은 큰 흐름을 보고 과감하게 뛰는 기세예요.',
  '타고난 뱀띠의 결은 속을 쉽게 보이지 않는 깊은 생각과 집요함이에요.',
  '타고난 말띠의 결은 멀리 보고 지치지 않고 달리는 활력이에요.',
  '타고난 양띠의 결은 곁을 따뜻하게 채우는 다정함이에요.',
  '타고난 원숭이띠의 결은 재치 있게 판을 바꾸는 재주예요.',
  '타고난 닭띠의 결은 디테일을 놓치지 않는 꼼꼼함이에요.',
  '타고난 개띠의 결은 한번 믿으면 끝까지 지키는 의리예요.',
  '타고난 돼지띠의 결은 넉넉하게 품고 잘 먹고 잘 쉬는 복이에요.',
];

/** Today's reading for the animal's relation with the day's branch (pair, triad, clash, same, plain). */
const ANIMAL_LINK = {
  pair: [
    '손을 내미는 만큼 기운이 돌아오는 하루예요. 말이 잘 통하고 부탁한 일도 생각보다 수월하게 풀려요. 곁에 있는 사람과 작은 일 하나를 같이 해보세요.',
    '사람을 통해 좋은 기운이 부드럽게 들어와요. 먼저 건넨 인사가 다음 기회의 문을 열어 줘요. 혼자 안고 있던 고민을 한 사람에게 꺼내 보세요.',
    '오늘은 곁에 귀인이 앉아 있는 날이에요. 작은 도움도 반갑게 받아들이는 쪽이 일을 여는 열쇠가 돼요. 받은 만큼 고마움을 말로 남겨 보세요.',
  ],
  triad: [
    '같은 방향을 보는 사람과 손을 맞추면 평소보다 훨씬 빠르게 움직여요. 혼자 하던 일을 둘로 나눠 맡겨 보세요. 팀의 속도가 오늘의 운을 키워요.',
    '내 장점과 남의 장점이 서로 빈자리를 채워 주는 하루예요. 모임이나 작업에서 먼저 판을 깔아 보세요. “같이 해요” 한마디가 큰 힘이 돼요.',
    '함께할수록 속도가 붙는 날이에요. 앞에 나서기보다 옆에서 거드는 쪽이 오히려 큰 성과로 돌아와요. 동료의 말을 끝까지 들어 보세요.',
  ],
  clash: [
    '기운이 서로 부딪히기 쉬우니 서두르지 말고 한 박자 늦게 움직여 보세요. 말이 앞서 나가면 오해가 생기기 쉬워요. 급한 결정은 하루 미루는 편이 좋아요.',
    '평소보다 약속이 꼬이거나 길이 막힐 수 있어요. 중요한 연락은 한 번 더 확인하고, 몸을 충분히 쉬게 하는 쪽이 이득이에요. 작은 불편은 흘려보내세요.',
    '안쪽을 다스리는 게 먼저인 날이에요. 목소리를 낮추고 천천히 말하면 부딪힘이 절반으로 줄어요. 저녁에는 일찍 집으로 향하는 게 좋아요.',
  ],
  same: [
    '내 힘은 그대로이니 주변에 맞추기보다 내 페이스를 지키는 게 좋아요. 익숙한 루틴을 그대로 따르면 편안하게 흘러가요. 무리하게 새것을 벌이지 마세요.',
    '같은 기운끼리 만나 조금은 고집이 세지는 날이에요. 내 뜻을 굽히지 않되 남의 속도도 틀리지 않았다고 봐주세요. 하던 일을 이어 가면 무리 없이 마무리돼요.',
    '내 중심이 그대로 유지되는 하루예요. 크게 새로 시작하기보다 지금 하고 있는 것을 다듬기에 알맞아요. 오후에 잠깐 숨을 고르면 더 안정적으로 흘러가요.',
  ],
  plain: [
    '특별한 변수보다 하던 대로 해내는 힘이 이기는 날이에요. 눈에 띄는 일은 적어도 손안의 일은 차분히 정리돼요. 미뤄둔 소소한 일 하나를 해두면 저녁이 편해요.',
    '잔잔하게 지나가는 날일수록 욕심을 조금 내려놓으면 마음이 가벼워져요. 서두르기보다 호흡을 고르고 한 가지에 집중해 보세요. 작은 규칙 하나가 하루를 단단하게 해요.',
    '스스로에게 작은 약속 하나만 정해 지키면 기분 좋게 끝나는 날이에요. 사람과의 일정은 평소대로만 지켜도 충분해요. 남는 시간은 나를 위한 정리에 써보세요.',
  ],
};

const PEOPLE_TIP = {
  pair: ['먼저 연락한 사람에게 기운이 더 모여요. 고마웠던 사람에게 짧게 안부를 보내 보세요.', '주변의 제안을 흘려듣지 말고 하나만 골라 같이 해보세요.'],
  triad: ['같이 하면 빨라요. 회의나 모임에서 아이디어를 아끼지 말고 꺼내 보세요.', '나와 결이 다른 사람의 장점을 하나 골라 칭찬해 주세요. 팀의 속도가 올라가요.'],
  clash: ['말은 반 박자 천천히, 약속은 한 번 더 확인하세요. 오늘은 맞서기보다 거리를 두는 게 이득이에요.', '예민해지기 쉬운 날이니 통화 전에 숨을 한 번 고르고 시작하세요.'],
  same: ['아끼는 사람에게만 조금 더 솔직하게 말해 보세요. 같은 결의 사람과는 오래 이야기해도 피곤하지 않아요.', '내 페이스를 지키되, 주변의 제안도 “해볼게” 정도로 열어 두세요.'],
  plain: ['새로 사람을 늘리기보다 익숙한 인연을 잘 챙기기 좋은 날이에요.', '눈에 띄지 않는 사람에게 먼저 물어보세요. 예상 밖의 답이 옵니다.'],
};

/** Work tip by the day's relation to my element: 0 same, 1 express, 2 results, 3 duty, 4 learn. */
const WORK_TIP = [
  ['하던 일을 같은 리듬으로 밀고 가면 잘 풀려요. 새 일을 벌이기보다 마무리에 힘을 주세요.', '내 방식대로 가도 좋은 날이에요. 손에 익은 도구로 바로 시작해 보세요.'],
  ['내 안의 생각을 밖으로 꺼내 보이기 좋아요. 초안, 기획, 말 한마디가 결과물의 씨앗이 돼요.', '표현하는 일이 잘 풀려요. 미뤄둔 글을 보내거나 아이디어를 한 사람에게 먼저 들려주세요.'],
  ['목표를 정하고 밀어붙이기 알맞은 날이에요. 어려운 일 하나를 골라 오전에 처리해 두세요.', '정리하고 성과를 내기 좋아요. 숫자와 마감을 한 번 점검해 보세요.'],
  ['일이 나를 조이는 느낌이 들 수 있어요. 서두르지 말고 순서를 매겨 하나씩 줄이면 편해져요.', '약속과 기준이 나를 다듬어 주는 날이에요. 무리한 일정은 미루는 것도 지혜예요.'],
  ['배우고 채우기 좋은 날이에요. 흥미로운 글 하나를 읽거나 잘하는 사람에게 물어보세요.', '주변에서 힘이 들어와요. 도움을 받아들이고 오늘은 베풀기보다 챙겨 받으세요.'],
];

const CARE_TIP = {
  pair: ['기대가 커져 무리한 약속을 잡지 말고, 오늘 할 수 있는 만큼만 인심을 쓰세요.', '도와주느라 내 일을 놓치지 않게 일정에 빈칸을 하나 남겨두세요.'],
  triad: ['여럿이 힘을 합치다 보니 내 몫을 흐리게 넘기지 않도록 역할을 분명히 정하세요.', '분위기에 휩쓸려 계획에 없던 지출을 하지 않게 한 번 멈춰 보세요.'],
  clash: ['급한 말을 그대로 내뱉지 말고, 한 번 숨을 고른 뒤에 이야기하세요.', '운전이나 이동 중에는 평소보다 한 박자 천천히 움직이세요.'],
  same: ['내 생각만 맞다고 밀어붙이면 주변이 멀어져요. 다른 의견을 하나는 들어 보세요.', '익숙함에 기대어 확인을 건너뛰지 마세요. 작은 실수가 크게 번질 수 있어요.'],
  plain: ['특별한 일이 없다고 하루를 흘려보내면 아쉬워요. 작은 것 하나는 마음에 남겨 보세요.', '결정을 미루다 저녁까지 끌지 않게 오전에 하나만 정리해 두세요.'],
};

const KEYWORDS = ['먼저 건네는 인사', '한 박자 쉼', '작은 메모', '짧은 산책', '물 한 잔', '솔직한 한마디', '책상 정리', '이른 취침', '질문 하나', '고마움 표현', '초록 한 점', '창밖 보기', '손글씨 한 줄', '따뜻한 차', '하나만 끝내기', '다정한 거절', '주머니 정리', '10분 일찍', '하늘 한 번', '가만히 듣기'];

/** One sentence for each of the twelve star signs. */
const SIGN_TRAIT = [
  '타고난 양자리의 결은 앞장서서 길을 여는 불꽃이에요.',
  '타고난 황소자리의 결은 아끼고 모아 단단하게 지키는 고집이에요.',
  '타고난 쌍둥이자리의 결은 질문이 많고 말이 가벼운 호기심이에요.',
  '타고난 게자리의 결은 품고 보살피는 다정한 껍데기예요.',
  '타고난 사자자리의 결은 무대에 서면 환해지는 자신감이에요.',
  '타고난 처녀자리의 결은 작은 차이를 읽는 섬세한 눈이에요.',
  '타고난 천칭자리의 결은 사이에서 균형을 찾는 안목이에요.',
  '타고난 전갈자리의 결은 한번 꽂히면 끝까지 파고드는 집중이에요.',
  '타고난 사수자리의 결은 먼 곳을 향해 활을 당기는 자유로움이에요.',
  '타고난 염소자리의 결은 한 걸음씩 쌓아 올라가는 책임감이에요.',
  '타고난 물병자리의 결은 남다른 생각으로 새 바람을 부르는 독창성이에요.',
  '타고난 물고기자리의 결은 물결을 먼저 느끼는 공감이에요.',
];

/** Emotional and conversation flow by the moon's phase tonight (0 new moon … 4 full moon … 7 waning crescent). */
const MOON_MOOD = [
  '마음이 새로 시작되는 때라 감정의 온도가 천천히 올라오고 있어요. 조용히 계획을 세우는 쪽이 편하고, 말보다 메모가 잘 맞는 날이에요.',
  '마음속에 작은 불씨가 붙는 날이에요. 누군가에게 먼저 말을 걸면 생각보다 반갑게 맞아 줘요. 표현은 짧게 나눠서 하는 게 좋아요.',
  '마음에 속도가 붙는 때예요. 하던 이야기를 밀어붙이기 좋지만 말이 날카로워지지 않게 한 호흡 조절하세요. 대화는 결론을 글로 확인하면 오해가 줄어요.',
  '감정이 차오르고 사람을 향한 마음이 커지는 날이에요. 함께하는 약속에서 좋은 기가 오가요. 기대를 말로 확인하면 서운함이 줄어들어요.',
  '감정이 가장 환하게 드러나는 날이에요. 마음속 이야기가 자연스럽게 밖으로 나와요. 기쁨은 나누고, 서운함은 한 박자 쉬었다가 말하세요.',
  '감정의 파도가 한 번 지나가는 때예요. 어제의 감정에 오늘을 묶어 두지 않아요. 큰 대화보다 곁에 있는 사람과 가볍게 이야기하는 게 좋아요.',
  '마음이 정리되는 날이에요. 불필요한 약속을 하나 내려놓기 좋아요. 솔직한 대화가 마무리로 이어지니 지그시 들어주세요.',
  '한 달의 감정이 가라앉고 다음을 준비하는 날이에요. 혼자만의 시간을 조금 두고, 잠자기 전에 오늘을 한 줄로 정리해 보세요.',
];

/** Focus tip by the sign's element group (fire, earth, air, water). */
const SIGN_FOCUS = [
  ['눈에 띄는 일을 하나 골라 나서 보세요. 발표, 제안, 글 올리기처럼 빛을 보는 일이 잘 맞아요.', '하고 싶었지만 미뤄둔 제안을 오늘 꺼내 보세요. 열정이 전달력이 돼요.'],
  ['손에 잡히는 일을 정리하기 좋아요. 책상 한 칸, 서류 하나, 숫자 점검처럼 구체적인 것부터요.', '계획표를 다시 매만지고 일정이나 가계부 하나를 점검해 보세요.'],
  ['사람과 이야기를 나누는 일에 집중하세요. 질문 하나, 메시지 한 통이 새 정보를 끌어옵니다.', '읽고 쓰고 묻는 일이 잘 풀려요. 떠오른 아이디어를 글로 남겨 보세요.'],
  ['마음이 가는 쪽을 조용히 살펴보세요. 음악, 영상, 산책처럼 감정을 채우는 일이 잘 맞아요.', '직감이 오면 적어 두세요. 사람 이야기를 가만히 들어주는 것도 오늘의 실천이에요.'],
];

const SIGN_CARE = [
  ['성급히 결론을 말해 다툼이 생기지 않게 하세요.', '기세가 앞서다 지치지 않게 중간에 물 한 잔과 휴식을 챙기세요.'],
  ['고집이 세져 변하는 상황에 발목 잡히지 않게 한 번 더 들어보세요.', '일을 다 떠안기보다 나눠 맡기세요.'],
  ['말이 가볍게 흩어지지 않게 중요한 약속은 글로 남기세요.', '생각이 많아져 잠이 얕아지지 않게 밤에는 화면을 덜 보세요.'],
  ['남의 감정까지 다 담으려다 지치지 않게 하세요.', '서운함은 혼자 곱씹기보다 부드럽게 한 번 말해 보세요.'],
];

const TAROT_EXTRA = [
  (name, kw) => `타로의 ${name}은 오늘 ‘${kw}’라는 열쇠를 건네요. 이 결을 곁에 두고 작은 결정부터 시작해 보세요.`,
  (name, kw) => `${name} 카드가 가리키는 건 ‘${kw}’. 오늘은 이 한 가지 태도만 기억해도 충분해요.`,
  (name, kw) => `카드 ${name}는 ‘${kw}’의 기운을 담고 있어요. 무리해서 바꾸기보다 오늘의 리듬에 이 결을 살짝 섞어 보세요.`,
  (name, kw) => `오늘의 카드 ${name}. ‘${kw}’ — 이 말을 하루의 나침반 삼아 한 번씩 되짚어 보세요.`,
];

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

/** Everything the #draw result needs beyond the headline type. */
export function drawDetail(d) {
  const ko = lang === 'ko';
  const seed = [d.date, d.animal, d.sign, d.rel, d.energy.join('-'), d.tarot, d.mode].join('/');
  const born = !!d.hasBirth && d.animal >= 0 && d.sign >= 0;
  const a = d.animal >= 0 ? d.animal : d.pillar[1]; // without a birthday: today's branch as the representative animal
  const s = d.sign >= 0 ? d.sign : d.moon.sign; // and the moon's sign as the representative star sign
  const link = d.link || branchRelation(a, d.pillar[1]);
  const rA = rng(seed + '/animal'), rS = rng(seed + '/sign'), rT = rng(seed + '/tarot'), rL = rng(seed + '/luck');
  const links = L.ui.drawLinks || LINK_BADGE;
  const badge = ko ? LINK_BADGE[link] : (links[link] || link);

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
  let animal;
  if (ko) {
    animal = {
      idx: a, name: L.animals[a], link, badge,
      sub: born ? L.links[link] : t('drawFallbackTag'),
      overall: `${pickOne(ANIMAL_LINK[link], rA)} ${ANIMALS[a]}`,
      people: `${pickOne(PEOPLE_TIP[link], rA)} ${pickOne(WORK_TIP[d.rel], rA)}`,
      care: pickOne(CARE_TIP[link], rA),
      keyword: pickOne(KEYWORDS, rA),
      fallback: !born,
    };
  } else {
    animal = {
      idx: a, name: L.animals[a], link, badge,
      sub: born ? '' : t('drawFallbackTag'),
      overall: L.links[link],
      people: `${t('drawFbPeople')} ${t('drawFbWork')}`,
      care: t('drawFbCare'),
      keyword: L.tarot[d.tarot][1].split('·')[0].trim(),
      fallback: !born,
    };
  }

  // ---------------------------------------------------------------- star sign
  const signEl = s % 4;
  let sign;
  if (ko) {
    sign = {
      idx: s, name: L.signs[s],
      moonPhase: L.moon[d.moon.index], moonSign: L.signs[d.moon.sign],
      sub: born ? L.moonEl[signEl] : `${t('drawFallbackTag')} ${L.moonEl[signEl]}`,
      flow: `${MOON_MOOD[d.moon.index]} ${SIGN_TRAIT[s]}`,
      focus: pickOne(SIGN_FOCUS[signEl], rS),
      care: pickOne(SIGN_CARE[signEl], rS),
      fallback: !born,
      elKo: SIGN_EL[signEl],
    };
  } else {
    sign = {
      idx: s, name: L.signs[s],
      moonPhase: L.moon[d.moon.index], moonSign: L.signs[d.moon.sign],
      sub: born ? L.moonEl[signEl] : `${t('drawFallbackTag')} ${L.moonEl[signEl]}`,
      flow: L.flow.signs[s],
      focus: t('drawFbFocus'),
      care: t('drawFbCare'),
      fallback: !born,
      elKo: '',
    };
  }

  // ---------------------------------------------------------------- tarot & five energies
  const tarotName = L.tarot[d.tarot][0], tarotKw = L.tarot[d.tarot][1];
  const topName = L.elements[ELEMENTS[d.top]], lackName = L.elements[ELEMENTS[d.lack]];
  const tarot = {
    n: d.tarot, name: tarotName, keyword: tarotKw, advice: L.tarot[d.tarot][2],
    extra: ko ? pickOne(TAROT_EXTRA, rT)(tarotName, tarotKw) : '',
    energyTop: t('energyTop', { x: topName }),
    energyLack: t('energyLack', { x: lackName }),
    lackTip: L.elementTip[ELEMENTS[d.lack]],
    topName, lackName,
  };

  return { born, a, s, link, badge, brief, luck, animal, sign, tarot, dayEl };
}

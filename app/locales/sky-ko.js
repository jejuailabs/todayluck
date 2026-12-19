// The map of today's people: abilities, grains (score steps) and interface strings.
export default {
  stats: ['시작운', '매력운', '재물운', '집중운', '직감운'], tiers: ['잔결', '물결', '은결', '금결', '별결'], dirs: ['북쪽', '북동쪽', '동쪽', '남동쪽', '남쪽', '남서쪽', '서쪽', '북서쪽'],
  ui: {
    skyTitle: '오늘의 결 지도', skyLead: '오늘 뽑은 사람들의 행운 능력치를 나를 기준으로 펼쳐봐요.', skyNear: '내 주변의 오늘', skyTop: '오늘의 높은 점수', skyMore: '더보기', skyCount: '오늘 {n}명',
    skyEmpty: '오늘 지도에 나온 사람이 아직 없어요. 첫 번째 결이 되어볼까요?', skyAlone: '지금은 나뿐이에요. 친구를 부르면 지도가 채워져요.', skyFail: '지도를 불러오지 못했어요. 잠시 뒤 다시 열어주세요.',
    fillTitle: '오늘의 결 채우기', fillLead: '회색은 아직 안 해본 운세예요. 누르면 바로 할 수 있고, 마치면 여기에 채워져요.', fillAll: '오늘의 결을 모두 채웠어요!', fillTry: '해보기', fillBack: '결 지도에서 보기',
    myLuck: '나의 오늘 능력치', luckWait: '오늘의 나를 뽑으면 행운 능력치와 내 기호가 나와요.', luckPlay: '놀이를 하나 마칠 때마다 1점씩 올라가요.', point: '{n}점', myRank: '{m}명 중 {n}번째', signHow: '기호 읽는 법',
    signA: ['바깥 고리', '점수의 단계예요. 잔결, 물결, 은결, 금결, 별결 순서로 채워지고 별결은 금색이에요.'], signB: ['네 개의 점', '오른쪽 위부터 시계 방향으로 E/I, N/S, F/T, P/J. 채워진 점은 앞 글자, 빈 점은 뒤 글자예요.'], signC: ['가운데 별', '위에서부터 시계 방향으로 시작, 매력, 재물, 집중, 직감이에요. 길게 뻗은 쪽이 오늘 강해요.'], signD: ['가운데 구슬', '오늘 가장 강한 능력의 오행 색이에요.'],
    here: '같은 동네', hereWide: '같은 지역', away: '{d} 약 {n}km', placeSet: '내 지역 고르기', placeNeed: '지역을 고르면 방향과 거리가 나와요.', placeNow: '내 지역: {x}', placeChange: '바꾸기', placeArea: '시·도 / 나라', placeTown: '지역', placeWhole: '{x} (넓은 지역만)',
    shareOn: '지도에 나도 보이기', shareNote: '다른 사람에게 보이는 것: 고른 지역, 오늘의 결과 기운, 기호, 능력치, 점수, “{x}” 같은 별칭. 이름과 정확한 위치는 보이지 않고, 기기의 위치도 쓰지 않아요. 매일 뽑으면 자동으로 올라가고 언제든 끌 수 있어요.', shareLogin: '로그인하면 지도에 나타나요.', shareWait: '오늘의 나를 뽑으면 지도에 나타나요.', shareLive: '지도에 보이는 중', shareOff: '나는 지도에 보이지 않아요.', placeClear: '지역 지우기', placeSaved: '지역을 저장했어요.',
    tabMap: '지도', tabPlace: '지역별', tabType: '성향별', tabScore: '점수별', people: '{n}명', average: '평균 {n}점', mapNear: '내 주변', mapAll: '전체', zoomIn: '확대', zoomOut: '축소', mapNote: '점은 사람의 위치가 아니라 고른 지역의 한가운데예요.', meHere: '나', versus: '나와 능력치 비교', moreN: '{n}명 더 보기', skyFun: '행운 능력치는 재미로 보는 값이에요.',
    skyPrivacy: '‘오늘의 결 지도’에 보이기를 켠 경우에만, 직접 고른 지역과 오늘의 결, 능력치, 점수, 별칭을 저장하고 다른 사용자에게 보여줘요. 기기의 위치(GPS)는 쓰지 않아요. 끄거나 계정을 삭제하면 저장된 내용은 바로 지워지고, 지도에서는 20분 안에 사라져요.',
  },
};

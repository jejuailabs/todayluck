// 로또 과학적 접근·통계 조합 옵션 패널 (독립 시행 안내 포함)
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/** Six distinct numbers from 1–45 from the browser's secure random source; never the same set as the one before. */
export function newLottoNumbers(previous = []) {
  const same = nums => nums.length === previous.length && nums.every((n, i) => n === previous[i]);
  const range = 0x100000000, limit = range - (range % 45); // rejection sampling: no modulo bias
  const pick = () => { const b = new Uint32Array(1); let x; do { crypto.getRandomValues(b); x = b[0]; } while (x >= limit); return 1 + (x % 45); };
  for (;;) {
    const set = new Set();
    while (set.size < 6) set.add(pick());
    const nums = [...set].sort((a, b) => a - b);
    if (!same(nums)) return nums;
  }
}

export function pickLotto(mode = 'random') {
  for (let attempt = 0; attempt < 250; attempt++) {
    const set = new Set();
    while (set.size < 6) set.add(randInt(1, 45));
    const nums = [...set].sort((a, b) => a - b);
    const odd = nums.filter(n => n % 2 === 1).length;
    const low = nums.filter(n => n <= 22).length;
    const sum = nums.reduce((s, n) => s + n, 0);
    const consec = nums.some((n, i) => i > 0 && n === nums[i - 1] + 1);
    const ends = new Set(nums.map(n => n % 10)).size;
    if (mode === 'random') return nums;
    if (mode === 'oddeven' && (odd === 3 || odd === 4 || odd === 2)) return nums;
    if (mode === 'highlow' && (low === 3 || low === 4 || low === 2)) return nums;
    if (mode === 'sum' && sum >= 100 && sum <= 175) return nums;
    if (mode === 'noconsec' && !consec) return nums;
    if (mode === 'ends' && ends >= 5) return nums;
    if (mode === 'balanced' && odd >= 2 && odd <= 4 && low >= 2 && low <= 4 && sum >= 100 && sum <= 175 && !consec && ends >= 5) return nums;
  }
  return pickLotto('random');
}

const MODES = [
  ['balanced', '종합 균형', '홀짝+고저+합계+끝수 모두 통과'],
  ['oddeven', '홀짝 균형', '홀·짝 3:3 또는 4:2'],
  ['highlow', '고저 분산', '1~22 / 23~45 균형 분포'],
  ['sum', '합계 구간', '총합 100~175 중앙 구간'],
  ['noconsec', '연속 제외', '나란한 연속번호 제외'],
  ['ends', '끝수 분산', '같은 끝자리 중복 최소화'],
  ['random', '완전 무작위', '순수 난수 6개 추첨'],
];

const ballCls = n => n <= 10 ? 'b1' : n <= 20 ? 'b2' : n <= 30 ? 'b3' : n <= 40 ? 'b4' : 'b5';

export function lottoLabHtml() {
  return `<section class="card lotto-lab" id="lottoLab" aria-label="통계·조합 번호 연구실">
    <div class="ll-head">
      <div><small class="ll-kicker">LOTTO LAB · 통계 조합</small><h2>과학적 접근 옵션으로 뽑기</h2></div>
      <a class="ll-history" href="https://www.dhlottery.co.kr/lt645/result" target="_blank" rel="noopener">역대 당첨기록 ↗</a>
    </div>
    <p class="ll-note">로또는 매 회차 <b>독립 시행</b>이라 어떤 기법도 실제 당첨 확률 자체를 높이지는 않아요. 다만 흔한 패턴 쏠림(중복 당첨 시 배분 감소)을 줄이는 통계 필터로 재미있게 조합해 볼 수 있어요.</p>
    <div class="ll-modes">${MODES.map(([id, label, desc], i) => `<button type="button" class="ll-mode${i === 0 ? ' on' : ''}" data-ll-mode="${id}" title="${desc}"><b>${label}</b><small>${desc}</small></button>`).join('')}</div>
    <div class="ll-out" id="llOut" aria-live="polite"><span class="ll-empty">아래 버튼을 눌러 조합을 만들어 보세요</span></div>
    <div class="ll-actions">
      <button type="button" class="primary-button" id="llPickBtn">선택 옵션으로 6개 조합 뽑기</button>
      <a class="secondary-button" href="#charm">오늘의 로또 부적 만들기 →</a>
    </div>
  </section>`;
}

export function bindLottoLab() {
  const box = document.querySelector('#lottoLab');
  if (!box || box.dataset.bound) return;
  box.dataset.bound = '1';
  let mode = 'balanced';
  box.addEventListener('click', e => {
    const m = e.target.closest('[data-ll-mode]');
    if (m) {
      mode = m.dataset.llMode;
      box.querySelectorAll('.ll-mode').forEach(b => b.classList.toggle('on', b === m));
      return;
    }
    if (e.target.closest('#llPickBtn')) {
      const nums = pickLotto(mode);
      const sum = nums.reduce((s, n) => s + n, 0);
      const odd = nums.filter(n => n % 2 === 1).length;
      const out = box.querySelector('#llOut');
      out.innerHTML = `<div class="ll-balls">${nums.map(n => `<i class="ll-ball ${ballCls(n)}">${n}</i>`).join('')}</div><p class="ll-meta">합계 <b>${sum}</b> · 홀/짝 <b>${odd}:${6 - odd}</b></p>`;
    }
  });
}

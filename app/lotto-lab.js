import { L, t } from './i18n.js';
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

const MODES = ['balanced', 'oddeven', 'highlow', 'sum', 'noconsec', 'ends', 'random']; // names in L.more.lotto

const ballCls = n => n <= 10 ? 'b1' : n <= 20 ? 'b2' : n <= 30 ? 'b3' : n <= 40 ? 'b4' : 'b5';

export function lottoLabHtml() {
  return `<section class="card lotto-lab" id="lottoLab" aria-label="${t('llAria')}">
    <div class="ll-head">
      <div><small class="ll-kicker">${t('llKicker')}</small><h2>${t('llTitle')}</h2></div>
      <a class="ll-history" href="https://www.dhlottery.co.kr/lt645/result" target="_blank" rel="noopener">${t('llHistory')} ↗</a>
    </div>
    <p class="ll-note">${t('llNote')}</p>
    <div class="ll-modes">${MODES.map((id, i) => { const [label, desc] = L.more.lotto[id]; return `<button type="button" class="ll-mode${i === 0 ? ' on' : ''}" data-ll-mode="${id}" title="${desc}"><b>${label}</b><small>${desc}</small></button>`; }).join('')}</div>
    <div class="ll-out" id="llOut" aria-live="polite"><span class="ll-empty">${t('llEmpty')}</span></div>
    <div class="ll-actions">
      <button type="button" class="primary-button" id="llPickBtn">${t('llPick')}</button>
      <a class="secondary-button" href="#charm">${t('llCharm')} →</a>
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
      out.innerHTML = `<div class="ll-balls">${nums.map(n => `<i class="ll-ball ${ballCls(n)}">${n}</i>`).join('')}</div><p class="ll-meta">${t('llSum')} <b>${sum}</b> · ${t('llOdd')} <b>${odd}:${6 - odd}</b></p>`;
    }
  });
}

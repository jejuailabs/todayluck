// 오늘의 데일리 리포트 — 실제 음력 날짜, 절기, 오늘의 일진(년·월·일주), 가장 강한 오행, 나와의 연계
import { state, today } from './store.js';
import { L, lang } from './i18n.js';
import { pillars, stemElement, elementCounts, ELEMENTS, STEMS, BRANCHES } from './engine.js';

const EL_HANJA = ['木', '火', '土', '金', '水'];
const EL_DESC = {
  wood: '새로 시작하고 뻗어 나가는 기운이 강해요.',
  fire: '표현과 열정, 사람 사이의 온기가 올라오는 날이에요.',
  earth: '중심을 잡고 차분히 다지는 힘이 강해요.',
  metal: '정리·결단·마무리에 선명한 힘이 실려요.',
  water: '생각이 깊어지고 유연하게 흘러가는 날이에요.',
};
// Approximate solar term dates (MM-DD) — shown when within ±2 days
const TERMS = [
  ['01-05', '소한'], ['01-20', '대한'], ['02-04', '입춘'], ['02-19', '우수'],
  ['03-06', '경칩'], ['03-21', '춘분'], ['04-05', '청명'], ['04-20', '곡우'],
  ['05-06', '입하'], ['05-21', '소만'], ['06-06', '망종'], ['06-21', '하지'],
  ['07-07', '소서'], ['07-23', '대서'], ['08-08', '입추'], ['08-23', '처서'],
  ['09-08', '백로'], ['09-23', '추분'], ['10-08', '한로'], ['10-23', '상강'],
  ['11-07', '입동'], ['11-22', '소설'], ['12-07', '대설'], ['12-22', '동지'],
];

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function lunarText(dateStr) {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d, 3, 0, 0));
    const parts = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric', timeZone: 'Asia/Seoul' }).formatToParts(dt);
    const mo = parts.find(p => p.type === 'month')?.value || '';
    const da = parts.find(p => p.type === 'day')?.value || '';
    if (mo && da) return `음력 ${mo}월 ${da}일`;
  } catch {}
  return '';
}

function solarTerm(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const t0 = Date.UTC(y, m - 1, d);
  for (const [md, name] of TERMS) {
    const [tm, td] = md.split('-').map(Number);
    const diff = Math.round((t0 - Date.UTC(y, tm - 1, td)) / 864e5);
    if (diff === 0) return name;
    if (diff === -1) return `${name} 하루 전`;
    if (diff === 1) return `${name} 다음 날`;
  }
  return '';
}

const pillarStr = pair => `${STEMS[pair[0]]}${BRANCHES[pair[1]]}`;

function pairRelation(me, dayEl) {
  const d = (dayEl - me + 5) % 5;
  if (d === 0) return { tag: '비화 · 같은 결', line: '오늘 기운이 나와 꼭 닮아 있어 내 페이스를 믿고 밀어붙이기 좋아요.' };
  if (d === 1) return { tag: '내가 생함 · 표현', line: '내 에너지가 밖으로 술술 풀려 나가는 날이에요. 말·글·결과물을 내보내 보세요.' };
  if (d === 2) return { tag: '내가 극함 · 성취', line: '목표를 정해 정리하고 마무리하기 딱 좋은 날이에요. 미뤄 둔 일 하나를 끝내 보세요.' };
  if (d === 3) return { tag: '나를 극함 · 조절', line: '주변 자극이 조금 센 날이니 무리한 약속보다 컨디션과 호흡을 먼저 챙기세요.' };
  return { tag: '나를 생함 · 충전', line: '오늘 기운이 나를 자연스럽게 받쳐 주는 날이에요. 배움·휴식·좋은 사람에게서 힘을 얻어 보세요.' };
}

export function dailyReportCard() {
  const ds = today();
  const [y, m, d] = ds.split('-').map(Number);
  const dow = ['일', '월', '화', '수', '목', '금', '토'][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const lunar = lunarText(ds);
  const term = solarTerm(ds);
  const tp = pillars(ds, '12:00', 'Asia/Seoul');
  const dayEl = stemElement(tp.day[0]);
  const counts = elementCounts(tp);
  const strongIdx = counts.indexOf(Math.max(...counts));
  const strongKey = ELEMENTS[strongIdx];
  const strongLabel = L.elements?.[strongKey] || strongKey;
  const dayElKey = ELEMENTS[dayEl];
  const dayElLabel = L.elements?.[dayElKey] || dayElKey;

  const p = state.profile;
  let linkHtml = `<div class="dr-link empty"><span>내 생일을 입력하면 오늘의 일진과 <b>나와의 궁합·보완 포인트</b>까지 바로 연결돼요.</span><a href="#start">생일 추가 →</a></div>`;
  if (p?.birth) {
    try {
      const mp = pillars(p.birth, p.time || '', p.zone || 'Asia/Seoul');
      const me = stemElement(mp.day[0]);
      const meCounts = elementCounts(mp);
      const lack = meCounts.indexOf(Math.min(...meCounts));
      const rel = pairRelation(me, dayEl);
      const bonus = lack === strongIdx || lack === dayEl
        ? `<span class="dr-bonus">✨ 내 부족한 <b>${esc(L.elements?.[ELEMENTS[lack]] || ELEMENTS[lack])}(${EL_HANJA[lack]})</b> 기운을 오늘 자연스럽게 채워 줘요!</span>`
        : '';
      linkHtml = `<div class="dr-link"><div class="dr-rel-head"><b>나와의 연계</b><span class="dr-tag">${esc(rel.tag)}</span></div><p>${esc(rel.line)}</p>${bonus}</div>`;
    } catch {}
  }

  return `<section class="card daily-report-card" aria-label="오늘의 데일리 리포트">
    <div class="dr-top">
      <div>
        <small class="dr-kicker">TODAY · 데일리 리포트</small>
        <h2 class="dr-date">${y}년 ${m}월 ${d}일 (${dow})</h2>
        <p class="dr-sub">${esc([lunar, term].filter(Boolean).join(' · '))}</p>
      </div>
      <div class="dr-spirit-box">
        <img src="daily-play/assets/element/${strongKey}.webp" alt="${esc(strongLabel)}" width="56" height="56">
        <span><b>${esc(strongLabel)}(${EL_HANJA[strongIdx]})</b> 강함</span>
      </div>
    </div>
    <div class="dr-pillars" aria-label="오늘의 일진">
      <div><small>년주</small><b>${esc(pillarStr(tp.year))}</b></div>
      <div><small>월주</small><b>${esc(pillarStr(tp.month))}</b></div>
      <div class="today"><small>일주(오늘)</small><b>${esc(pillarStr(tp.day))}</b></div>
    </div>
    <p class="dr-desc">오늘은 <b>${esc(dayElLabel)}(${EL_HANJA[dayEl]})</b> 일진 — ${esc(EL_DESC[dayElKey])}</p>
    ${linkHtml}
  </section>`;
}

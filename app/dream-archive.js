// 꿈해몽 공개 아카이브 + 검색/AI 친화 팁 카드 로테이션 (#report/dream)
const STORE_KEY = 'todayluck-dream-board-v1';

const SEEDS = [
  { id: 's1', date: '2026-12-22', tag: '돼지·재물', q: '커다란 돼지가 집 안으로 뛰어 들어오는 꿈', a: '예상치 못한 수입이나 좋은 소식이 들어올 징조로 자주 풀려요. 작은 기회도 놓치지 말고 잡아 보세요.' },
  { id: 's2', date: '2026-12-21', tag: '하늘·비행', q: '날개 없이 하늘을 가볍게 날아오르는 꿈', a: '눌려 있던 부담이 풀리고 시야가 넓어지는 흐름을 뜻해요. 미뤄 둔 계획에 첫 발을 떼기 좋은 시기예요.' },
  { id: 's3', date: '2026-12-21', tag: '이빨·변화', q: '흔들리던 이빨이 깔끔하게 빠지는 꿈', a: '오래 신경 쓰던 문제나 관계가 정리되고 새 국면이 열린다는 풀이가 많아요. 가벼운 마음으로 하루를 살펴보세요.' },
  { id: 's4', date: '2026-12-20', tag: '맑은 물', q: '맑고 투명한 계곡물에 발을 담그는 꿈', a: '마음이 정돈되고 기운이 맑아지는 신호로 봐요. 결정이 필요한 일이 있다면 차분히 기준을 세워 보세요.' },
  { id: 's5', date: '2026-12-20', tag: '시험·지각', q: '중요한 시험을 앞두고 시간이 촉박한 꿈', a: '완벽하게 해내고 싶은 책임감이 꿈으로 비친 경우가 많아요. 오늘 할 일 하나만 먼저 끝내면 마음이 한결 편해져요.' },
  { id: 's6', date: '2026-12-19', tag: '금·선물', q: '낯선 사람에게 반짝이는 열쇠나 금반지를 받는 꿈', a: '새 인연이나 문제 해결의 실마리가 가까이에 있다는 뜻으로 읽어요. 평소보다 대화의 문을 열어 두면 좋아요.' },
];

const TIPS = [
  { label: '오늘의 운세', title: '오늘의 나 뽑기로 하루의 결 먼저 확인하기', desc: '꿈에서 받은 느낌과 오늘 일진을 함께 보면 하루의 우선순위가 훨씬 선명해져요.', href: '#draw', cta: '오늘의 나 뽑기 →' },
  { label: '타로 1장', title: '기억에 남은 장면이 신경 쓰인다면 타로 1장', desc: '꿈 속 한 단어를 떠올리며 카드를 뒤집어 보면 지금 내 마음이 향하는 방향을 읽을 수 있어요.', href: '#tarot', cta: '타로 뒤집기 →' },
  { label: '사주 오행', title: '반복되는 꿈은 부족한 오행의 신호일 수 있어요', desc: '생년월일·시간으로 내 사주 오행 균형을 확인하고 오늘 채워야 할 기운을 알아보세요.', href: '#report/saju', cta: '나의 사주 보기 →' },
  { label: '토정비결 · 열두 달', title: '이번 달 흐름과 꿈을 나란히 놓고 읽기', desc: '월별 기운 변화(열두 달 흐름)와 함께 보면 좋은 꿈·조심할 꿈의 맥락이 잘 보여요.', href: '#report/year', cta: '열두 달 흐름 →' },
  { label: '64유형 성향', title: '나는 어떤 성향이라 이런 꿈을 자주 꿀까?', desc: '세부 성향 2축을 더해 64가지 유형으로 내 무의식·표현 패턴을 재미있게 짚어 보세요.', href: '#rarity', cta: '64유형 랭킹 →' },
  { label: '나의 연애 온도', title: '누군가 나오는 꿈이었다면 연애 성향 체크', desc: '20문항으로 내 연애 온도와 MBTI·오행 결합 카드, 잘 맞는 상대를 확인해 보세요.', href: '#love', cta: '연애 온도 재기 →' },
];

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function loadBoard() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
    if (Array.isArray(saved)) return [...saved, ...SEEDS];
  } catch {}
  return SEEDS;
}

export function dreamArchiveHtml() {
  const list = loadBoard();
  const cards = [];
  list.forEach((item, i) => {
    cards.push(`<article class="da-item">
      <div class="da-meta"><span class="da-tag">${esc(item.tag)}</span><time>${esc(item.date)}</time></div>
      <h3>${esc(item.q)}</h3>
      <p>${esc(item.a)}</p>
    </article>`);
    if (i % 2 === 1) {
      const tip = TIPS[Math.floor(i / 2) % TIPS.length];
      cards.push(`<aside class="da-tip">
        <span class="da-tip-kicker">TIP · ${esc(tip.label)}</span>
        <b>${esc(tip.title)}</b>
        <p>${esc(tip.desc)}</p>
        <a href="${tip.href}">${esc(tip.cta)}</a>
      </aside>`);
    }
  });
  return `<section class="da-wrap" aria-label="함께 보는 꿈해몽 기록">
    <div class="da-head">
      <h2>함께 보는 꿈해몽 기록</h2>
      <p>사람들이 자주 꾼 꿈과 풀이를 익명으로 차곡차곡 모아 뒀어요. 중간중간 오늘의 운세·타로·사주 팁도 함께 확인해 보세요.</p>
    </div>
    <div class="da-list">${cards.join('')}</div>
  </section>`;
}

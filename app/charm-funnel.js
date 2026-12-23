// 맥락형 부적 추천 카드 (#draw, #numbers, #love, #report/dream 결과 하단)
// 점수가 높든 낮든 '이유 있는 딱 1장'만 추천해서 강매 느낌 없이 #charm / #shop으로 연결한다.
import { SHOW_PRICES } from './plans.js';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const EL_INFO = [
  { key: 'wood', name: '나무(木)', boost: '성장 가속부', fix: '새싹 채움부', fixTip: '멈칫한 흐름에 시작하는 힘을 보태요.' },
  { key: 'fire', name: '불(火)', boost: '열기 잠금부', fix: '불꽃 보강부', fixTip: '식은 추진력과 자신감을 다시 깨워요.' },
  { key: 'earth', name: '흙(土)', boost: '중심 보존부', fix: '안정 채움부', fixTip: '흔들리는 마음을 단단히 잡아 줘요.' },
  { key: 'metal', name: '쇠(金)', boost: '결단 유지부', fix: '정리 보강부', fixTip: '흐릿한 기준을 선명하게 세워 줘요.' },
  { key: 'water', name: '물(水)', boost: '직감 잠금부', fix: '흐름 채움부', fixTip: '막힌 대화와 아이디어를 부드럽게 풀어요.' },
];

function cardHtml({ kicker, title, desc, price, badge, cta, href, img }) {
  return `<aside class="cf-card" aria-label="맞춤 부적 추천">
    <div class="cf-media">${img ? `<img src="${img}" alt="" loading="lazy">` : '<span class="cf-seal"></span>'}</div>
    <div class="cf-body">
      <div class="cf-top"><span class="cf-kicker">${esc(kicker)}</span>${SHOW_PRICES ? `<span class="cf-price">${esc(price)}</span>` : ''}</div>
      <h3 class="cf-title">${esc(title)}</h3>
      <p class="cf-desc">${esc(desc)}</p>
      <div class="cf-actions">
        <a class="cf-cta" href="${href}">${esc(cta)} →</a>
        <span class="cf-badge">${esc(badge)}</span>
      </div>
    </div>
  </aside>`;
}

/** #draw / #numbers / #frequency result context card */
export function charmFunnelForResult(kind, d) {
  if (!d) return '';
  if (kind === 'numbers') {
    const nums = (d.numbers || []).map(n => String(n).padStart(2, '0')).join(' · ');
    return cardHtml({
      kicker: 'LOTTO CHARM · 오늘의 로또 부적',
      title: `방금 뽑은 [${nums}] 기운 담기`,
      desc: '오늘의 행운번호 6개와 내 이름·고유 기호(Sigil)를 T·L 낙인으로 찍어 간직하거나 친구에게 보내세요.',
      price: '1,000원 · 베타',
      badge: '선물 가능',
      cta: '로또 부적 만들기',
      href: '#charm',
      img: 'daily-play/assets/charm/tl-seal.webp',
    });
  }
  if (kind === 'draw') {
    const lack = EL_INFO[d.lack ?? 2] || EL_INFO[2];
    const top = EL_INFO[d.top ?? 1] || EL_INFO[1];
    return cardHtml({
      kicker: `TODAY · ${lack.name} 기운 보강`,
      title: `오늘은 ${top.name} 강함 · ${lack.name} ${lack.fix}`,
      desc: `${lack.fixTip} 내 결과에 맞춘 보강 부적 1장을 바로 저장하거나 이름을 각인해 둘 수 있어요.`,
      price: '500원 · 내 부적 첫 장 무료',
      badge: 'T·L 낙인',
      cta: '오늘 기운 채우기',
      href: '#charm',
      img: `daily-play/assets/element/${lack.key}.webp`,
    });
  }
  return '';
}

/** #love result card */
export function charmFunnelForLove(r) {
  if (!r) return '';
  const hot = (r.temp || 36) >= 37.5;
  return cardHtml({
    kicker: hot ? 'LOVE LOCK · 인연 굳히기' : 'LOVE WARM · 온도 올리기',
    title: hot ? '좋은 연애 기운을 부적에 잠가 두기' : '설렘 기운을 채워 주는 커스텀 부적',
    desc: '두 사람의 이름이나 소원을 담아 고유 기호(Sigil) 부적으로 만들고 링크로 살짝 전해 보세요.',
    price: '1,000원 · 베타',
    badge: '이름 각인',
    cta: '인연 부적 새기기',
    href: '#charm',
    img: 'daily-play/assets/charm/tl-seal.webp',
  });
}

/** #report/dream card */
export function charmFunnelForDream() {
  return cardHtml({
    kicker: 'DREAM RESET · 액막이 / 길몽 보존',
    title: '찜찜한 꿈은 털어 내고, 좋은 꿈은 굳혀 두기',
    desc: '오늘 꾼 꿈의 한마디를 담아 T·L 낙인이 찍힌 나만의 맞춤 부적으로 마음을 가볍게 정리하세요.',
    price: '500원 · 베타',
    badge: 'Sigil 각인',
    cta: '맞춤 부적 만들기',
    href: '#charm',
    img: 'daily-play/assets/charm/tl-seal.webp',
  });
}

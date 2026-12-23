// 맥락형 부적 추천 카드 (#draw, #numbers, #love, #report/dream 결과 하단)
// 점수가 높든 낮든 '이유 있는 딱 1장'만 추천해서 강매 느낌 없이 #charm / #shop으로 연결한다.
import { SHOW_PRICES } from './plans.js';
import { ELEMENTS } from './engine.js';
import { L, t, elName } from './i18n.js';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SEAL = 'daily-play/assets/charm/tl-seal.webp';
const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);

function cardHtml({ kicker, title, desc, price, badge, cta, href, img }) {
  return `<aside class="cf-card" aria-label="${esc(t('cfAria'))}">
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

/** #draw / #numbers result context card */
export function charmFunnelForResult(kind, d) {
  if (!d) return '';
  const F = L.more.funnel;
  if (kind === 'numbers') {
    const x = (d.numbers || []).map(n => String(n).padStart(2, '0')).join(' · ');
    return cardHtml({ ...F.numbers, title: fill(F.numbers.title, { x }), href: '#charm', img: SEAL });
  }
  if (kind === 'draw') {
    const l = d.lack ?? 2, [fix, tip] = F.fix[l], vars = { lack: elName(l), top: elName(d.top ?? 1), fix, tip }, c = F.draw;
    return cardHtml({ ...c, kicker: fill(c.kicker, vars), title: fill(c.title, vars), desc: fill(c.desc, vars), href: '#charm', img: `daily-play/assets/element/${ELEMENTS[l]}.webp` });
  }
  return '';
}

/** #love result card */
export function charmFunnelForLove(r) {
  if (!r) return '';
  return cardHtml({ ...L.more.funnel[(r.temp || 36) >= 37.5 ? 'hot' : 'warm'], href: '#charm', img: SEAL });
}

/** #report/dream card */
export function charmFunnelForDream() { return cardHtml({ ...L.more.funnel.dream, href: '#charm', img: SEAL }); }

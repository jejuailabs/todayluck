import { L, t } from './i18n.js';
// 꿈해몽 공개 아카이브 + 검색/AI 친화 팁 카드 로테이션 (#report/dream)
const STORE_KEY = 'todayluck-dream-board-v1';

/** Common dreams and tips are in L.more.dreams and L.more.tips; these are the pages the tips open. */
const TIP_LINKS = ['#draw', '#tarot', '#report/saju', '#report/year', '#rarity', '#love'];
const samples = () => L.more.dreams.map(([tag, q, a]) => ({ tag, q, a }));

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function loadBoard() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
    if (Array.isArray(saved)) return [...saved, ...samples()];
  } catch {}
  return samples();
}

export function dreamArchiveHtml() {
  const list = loadBoard();
  const cards = [];
  list.forEach((item, i) => {
    cards.push(`<article class="da-item">
      <div class="da-meta"><span class="da-tag">${esc(item.tag)}</span>${item.date ? `<time>${esc(item.date)}</time>` : ''}</div>
      <h3>${esc(item.q)}</h3>
      <p>${esc(item.a)}</p>
    </article>`);
    if (i % 2 === 1) {
      const k = Math.floor(i / 2) % TIP_LINKS.length, [label, title, desc, cta] = L.more.tips[k];
      cards.push(`<aside class="da-tip">
        <span class="da-tip-kicker">TIP · ${esc(label)}</span>
        <b>${esc(title)}</b>
        <p>${esc(desc)}</p>
        <a href="${TIP_LINKS[k]}">${esc(cta)} →</a>
      </aside>`);
    }
  });
  return `<section class="da-wrap" aria-label="${esc(t('daTitle'))}">
    <div class="da-head">
      <h2>${t('daTitle')}</h2>
      <p>${t('daLead')}</p>
    </div>
    <div class="da-list">${cards.join('')}</div>
  </section>`;
}

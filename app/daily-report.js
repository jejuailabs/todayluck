// 오늘의 데일리 리포트 — 실제 음력 날짜, 절기, 오늘의 일진(년·월·일주), 가장 강한 오행, 나와의 연계
import { state, today } from './store.js';
import { L, t, fmtDate, elName } from './i18n.js';
import { pillars, stemElement, elementCounts, ELEMENTS, STEMS, BRANCHES } from './engine.js';

// Approximate solar term dates (MM-DD), shown on the day itself and one day either side. Names are in L.more.daily.terms.
const TERMS = ['01-05', '01-20', '02-04', '02-19', '03-06', '03-21', '04-05', '04-20', '05-06', '05-21', '06-06', '06-21', '07-07', '07-23', '08-08', '08-23', '09-08', '09-23', '10-08', '10-23', '11-07', '11-22', '12-07', '12-22'];

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function lunarText(dateStr) {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d, 3, 0, 0));
    const parts = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric', timeZone: 'Asia/Seoul' }).formatToParts(dt);
    const mo = parts.find(p => p.type === 'month')?.value || '';
    const da = parts.find(p => p.type === 'day')?.value || '';
    if (mo && da) return t('drLunar', { m: mo, d: da });
  } catch {}
  return '';
}

function solarTerm(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const t0 = Date.UTC(y, m - 1, d);
  for (const [i, md] of TERMS.entries()) {
    const x = L.more.daily.terms[i], [tm, td] = md.split('-').map(Number);
    const diff = Math.round((t0 - Date.UTC(y, tm - 1, td)) / 864e5);
    if (diff === 0) return x;
    if (diff === -1) return t('drBefore', { x });
    if (diff === 1) return t('drAfter', { x });
  }
  return '';
}

const pillarStr = pair => `${STEMS[pair[0]]}${BRANCHES[pair[1]]}`;

export function dailyReportCard() {
  const ds = today();
  const lunar = lunarText(ds);
  const term = solarTerm(ds);
  const tp = pillars(ds, '12:00', 'Asia/Seoul');
  const dayEl = stemElement(tp.day[0]);
  const counts = elementCounts(tp);
  const strongIdx = counts.indexOf(Math.max(...counts));
  const strongKey = ELEMENTS[strongIdx];
  const strongLabel = L.elements?.[strongKey] || strongKey;

  const p = state.profile;
  let linkHtml = `<div class="dr-link empty"><span>${t('drNoBirth')}</span><a href="#start">${t('drAdd')} →</a></div>`;
  if (p?.birth) {
    try {
      const mp = pillars(p.birth, p.time || '', p.zone || 'Asia/Seoul');
      const me = stemElement(mp.day[0]);
      const meCounts = elementCounts(mp);
      const lack = meCounts.indexOf(Math.min(...meCounts));
      const [tag, line] = L.more.daily.rel[(dayEl - me + 5) % 5];
      const bonus = lack === strongIdx || lack === dayEl
        ? `<span class="dr-bonus">${t('drBonus', { x: esc(elName(lack)) })}</span>`
        : '';
      linkHtml = `<div class="dr-link"><div class="dr-rel-head"><b>${t('drLink')}</b><span class="dr-tag">${esc(tag)}</span></div><p>${esc(line)}</p>${bonus}</div>`;
    } catch {}
  }

  return `<section class="card daily-report-card" aria-label="${esc(t('drAria'))}">
    <div class="dr-top">
      <div>
        <small class="dr-kicker">${t('drKicker')}</small>
        <h2 class="dr-date">${esc(`${fmtDate(ds, { year: 'numeric', month: 'long', day: 'numeric' })} (${fmtDate(ds, { weekday: 'short' })})`)}</h2>
        <p class="dr-sub">${esc([lunar, term].filter(Boolean).join(' · '))}</p>
      </div>
      <div class="dr-spirit-box">
        <img src="daily-play/assets/element/${strongKey}.webp" alt="${esc(strongLabel)}" width="56" height="56">
        <span>${t('drStrong', { x: esc(elName(strongIdx)) })}</span>
      </div>
    </div>
    <div class="dr-pillars" aria-label="${esc(t('drPillars'))}">
      <div><small>${t('drYear')}</small><b>${esc(pillarStr(tp.year))}</b></div>
      <div><small>${t('drMonth')}</small><b>${esc(pillarStr(tp.month))}</b></div>
      <div class="today"><small>${t('drDay')}</small><b>${esc(pillarStr(tp.day))}</b></div>
    </div>
    <p class="dr-desc">${t('drDesc', { x: esc(elName(dayEl)), line: esc(L.more.daily.el[dayEl]) })}</p>
    ${linkHtml}
  </section>`;
}

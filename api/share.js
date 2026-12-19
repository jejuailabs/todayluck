// /s/TYPE and /i/CODE: link previews in the sender's language, then straight into the app. Stateless; nothing is looked up.
import { letters } from '../app/engine.js';
import ko from '../app/locales/ko.js';
import en from '../app/locales/en.js';
import ja from '../app/locales/ja.js';
import zh from '../app/locales/zh.js';
const LANG = { ko, en, ja, zh }, TAG = { ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-Hans' }, KINDS = ['draw', 'frequency', 'cookie', 'tarot', 'numbers', 'quiz', 'home'];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const one = v => String(Array.isArray(v) ? v[0] : v ?? '');
export default function handler(req, res) {
  const q = req.query, l = LANG[one(q.l)] ? one(q.l) : 'en', L = LANG[l], host = /^[a-z0-9.-]+(:\d+)?$/i.test(req.headers.host || '') ? req.headers.host : 'todayluck.vercel.app', site = `https://${host}`;
  let title = 'TODAYLUCK', desc = L.ui.metaDesc, image = 'today', hash = '';
  if (q.code !== undefined) { const code = one(q.code); if (/^[a-z2-9]{12}$/.test(code)) { title = L.ui.inviteText; desc = `TODAYLUCK · ${L.ui.friendsLead}`; image = 'invite'; hash = `#i/${code}`; } }
  else { const type = one(q.type), kind = one(q.k), charm = type.startsWith('charm-') ? type.slice(6) : ''; if (Object.hasOwn(L.charm.items, charm)) { title = `${L.ui.cmGot || L.charm.ui.cmGot}: ${L.charm.items[charm][0]}`; desc = L.charm.ui.cmOgDesc; image = 'charm'; } else if (/^table-[a-z2-9]{8}$/.test(type)) { title = L.table.ui.tbShare; desc = L.table.ui.tbOgDesc; image = 'table'; hash = `#table/${type.slice(6)}`; } else if (Object.hasOwn(L.types, type)) { title = `${type} · ${L.types[type][0]} (${letters(type)})`; desc = `${L.types[type][1]} ${L.ui.tryToo}`; image = type; } else { title = L.ui.brandLine; } hash ||= Object.hasOwn(L.charm.items, charm) ? `#gift/${charm}` : `#${KINDS.includes(kind) ? kind : 'draw'}`; }
  const to = `/?l=${l}${hash}`;
  res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', 'public, max-age=0, s-maxage=86400');
  res.status(200).send(`<!doctype html><html lang="${TAG[l]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta property="og:site_name" content="TODAYLUCK"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${site}/daily-play/assets/og/${image}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">${['invite', 'table'].includes(image) ? '<meta name="robots" content="noindex">' : ''}</head><body><a href="${esc(to)}">TODAYLUCK</a><script>location.replace(${JSON.stringify(to)})</script></body></html>`);
}

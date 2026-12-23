// Shareable image card, vertical video and links.
import { t, L, lang, typeName, named } from './i18n.js';
import { ROMAN, TYPE_COLOR, letters } from './engine.js';
import { sceneData } from './views.js';
export const FONT = '"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo","Yu Gothic","Hiragino Sans","Microsoft YaHei","PingFang SC",sans-serif', BRAND = 'Impact,"Arial Black",sans-serif';
const BG = { draw: '#f8eeeb', frequency: '#eee6f7', cookie: '#ffdf64', tarot: '#141953', numbers: '#eef1fa' };
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
export const SITE = local ? location.origin : 'https://todayluck.kr';
export const typeLink = (id, kind = 'draw') => local ? `${SITE}/?l=${lang}#${kind}` : `${SITE}/s/${id || 'today'}?l=${lang}&k=${kind}`;
export const charmLink = id => local ? `${SITE}/?l=${lang}#gift/${id}` : `${SITE}/s/charm-${id}?l=${lang}`;
export const tableLink = (c, share) => local || !share ? `${SITE}/#table/${c}` : `${SITE}/s/table-${c}?l=${lang}`;
export const inviteLink = c => local ? `${SITE}/?l=${lang}#i/${c}` : `${SITE}/i/${c}?l=${lang}`;
export function shareText(kind, d) {
  const s = sceneData(d);
  if (kind === 'cookie') return `${t('cookieTag')}: ${s.cookie}`;
  if (kind === 'tarot') return `${t('tarotShort')}: ${L.tarot[d.tarot][0]}. ${L.tarot[d.tarot][2]}`;
  if (kind === 'numbers') return `${t('numbersShort')}: ${d.numbers.join(', ')}`;
  return `${t('shareDraw', { x: `${d.mode} ${typeName(d.mode)} (${letters(d.mode)})` })}. ${s.theme}`;
}
/** 'shared' | 'copied' | 'cancel' | 'manual' */
const isMobileShare = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || matchMedia('(pointer: coarse)').matches;
function openPcShareModal(text, url) {
  document.querySelector('#tlShareModal')?.remove();
  const safe = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const enc = encodeURIComponent, full = `${text}\n${url}`;
  const dlg = document.createElement('dialog');
  dlg.id = 'tlShareModal'; dlg.className = 'modal pc-share-modal';
  dlg.innerHTML = `<div class="modal-head"><span class="wordmark">TODAYLUCK</span><button type="button" class="icon-button" data-sc="close" aria-label="${safe(t('close'))}">×</button></div>`
    + `<div class="pc-share-body"><h3>${t('psTitle')}</h3><p class="pc-share-preview">${safe(text)}</p>`
    + `<div class="pc-share-url"><input type="text" readonly value="${safe(url)}"><button type="button" class="primary-button" data-sc="copy">${t('psCopy')}</button></div>`
    + `<div class="pc-share-btns">`
    + `<a href="https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}" target="_blank" rel="noopener">${t('psX')}</a>`
    + `<a href="https://www.threads.net/intent/post?text=${enc(full)}" target="_blank" rel="noopener">${t('psThreads')}</a>`
    + `<a href="https://www.facebook.com/sharer/sharer.php?u=${enc(url)}" target="_blank" rel="noopener">${t('psFacebook')}</a>`
    + `</div><p class="pc-share-note" hidden>${t('psNote')}</p></div>`;
  document.body.append(dlg);
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.dataset.sc === 'close') { dlg.close(); dlg.remove(); return; }
    if (e.target.dataset.sc === 'copy') {
      navigator.clipboard?.writeText(full).catch(() => {});
      dlg.querySelector('.pc-share-note').hidden = false;
      e.target.textContent = t('psDone');
    }
  });
  dlg.showModal();
  return 'shared';
}
export async function share(text, url) {
  if (isMobileShare() && navigator.share) try { await navigator.share({ title: 'TODAYLUCK', text, url }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'cancel'; }
  if (!isMobileShare()) return openPcShareModal(text, url);
  try { await navigator.clipboard.writeText(`${text}\n${url}`); return 'copied'; } catch { return 'manual'; }
}
export function download(blob, name) { const u = URL.createObjectURL(blob), a = Object.assign(document.createElement('a'), { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); }

/** Breaks by words where there are spaces, by characters otherwise. */
export function wrap(ctx, text, width) {
  const units = /\s/.test(text) ? text.split(/(?<=\s)/) : [...text], lines = []; let line = '';
  for (const u of units) { if (line && ctx.measureText((line + u).trimEnd()).width > width) { lines.push(line.trimEnd()); line = ''; } line += u; while (ctx.measureText(line.trimEnd()).width > width && line.length > 1) { let n = line.length - 1; while (n > 1 && ctx.measureText(line.slice(0, n)).width > width) n--; lines.push(line.slice(0, n)); line = line.slice(n); } }
  if (line.trim()) lines.push(line.trimEnd()); return lines;
}
export function block(ctx, text, x, y, width, size, lh = 1.32, weight = 800) { ctx.font = `${weight} ${size}px ${FONT}`; const ls = wrap(ctx, text, width); ls.forEach((l, i) => ctx.fillText(l, x, y + i * size * lh)); return y + ls.length * size * lh; }
export const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

export async function imageCard(kind, d) {
  const W = 1080, H = 1350, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'), s = sceneData(d), dark = kind === 'tarot'; let bg = BG[kind], ink = dark ? '#fff' : '#111';
  if (kind === 'draw' || kind === 'frequency') { bg = TYPE_COLOR[d.mode]; ink = ['#141953', '#243ed3', '#f45f53'].includes(bg) ? '#fff' : '#111'; }
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = ink; x.font = `900 64px ${BRAND}`; x.fillText('TODAYLUCK', W / 2, 112); x.font = `700 32px ${FONT}`; x.fillText(`${s.displayDate} · ${t(kind === 'draw' ? 'todayMe' : kind + 'Short')}`, W / 2, 166);
  const A = 'daily-play/assets/';
  if (kind === 'draw' || kind === 'frequency') {
    const im = await load(`${A}vibe/${d.mode}.webp`); x.save(); x.beginPath(); x.roundRect(240, 206, 600, 600, 44); x.clip(); x.drawImage(im, 240, 206, 600, 600); x.restore(); x.lineWidth = 6; x.strokeStyle = ink; x.beginPath(); x.roundRect(240, 206, 600, 600, 44); x.stroke();
    x.font = `900 190px "Arial Black",Impact,sans-serif`; x.fillText(d.mode, W / 2, 988); x.font = `900 60px ${FONT}`; x.fillText(named(d.mode), W / 2, 1068); block(x, s.theme, W / 2, 1142, 900, 42);
    if (d.type) { x.font = `700 32px ${FONT}`; x.globalAlpha = .75; x.fillText(`${t('usual')} ${d.type}  →  ${t('today')} ${d.mode}`, W / 2, 1212); x.globalAlpha = 1; }
  } else if (kind === 'tarot') { const im = await load(`${A}tarot/${String(d.tarot).padStart(2, '0')}.webp`); x.drawImage(im, 288, 204, 504, 832); x.font = `900 54px ${FONT}`; x.fillText(`${L.tarot[d.tarot][0]} · ${ROMAN[d.tarot]}`, W / 2, 1112); block(x, L.tarot[d.tarot][2], W / 2, 1178, 900, 42); }
  else if (kind === 'cookie') { const im = await load(`${A}cookie.webp`), w = 560; x.globalCompositeOperation = 'multiply'; x.drawImage(im, (W - w) / 2, 230, w, w * im.height / im.width); x.globalCompositeOperation = 'source-over'; x.font = `900 78px ${FONT}`; const n = wrap(x, s.cookie, 900).length; x.fillStyle = '#fffaf0'; x.shadowColor = '#7a56102e'; x.shadowBlur = 30; x.fillRect(60, 890, 960, 130 + n * 104); x.shadowBlur = 0; x.fillStyle = '#14172e'; block(x, s.cookie, W / 2, 1010, 900, 78, 1.32, 900); x.fillStyle = ink; }
  else { d.numbers.forEach((n, i) => { const cx = 250 + i % 3 * 290, cy = 480 + Math.floor(i / 3) * 300; x.fillStyle = ['#243ed3', '#c8f832', '#f45f53'][i % 3]; x.beginPath(); x.arc(cx, cy, 120, 0, 7); x.fill(); x.fillStyle = i % 3 === 1 ? '#111' : '#fff'; x.font = '900 112px Arial,sans-serif'; x.fillText(String(n).padStart(2, '0'), cx, cy + 40); }); x.fillStyle = ink; block(x, t('numbersNote'), W / 2, 1060, 900, 38); }
  x.fillStyle = ink; x.font = `800 30px ${FONT}`; x.fillText(`${t('tryToo')}  ·  ${location.host}`, W / 2, 1300);
  return new Promise(r => c.toBlob(r, 'image/png'));
}

export const canRecord = () => !!window.MediaRecorder && !!HTMLCanvasElement.prototype.captureStream;
/** Replays the scene once and records it into a 9:16 frame. Returns null when interrupted. */
export async function recordVideo(scene, kind, d, index, alive) {
  const out = Object.assign(document.createElement('canvas'), { width: 720, height: 1280 }), x = out.getContext('2d'), stream = out.captureStream(30), mime = ['video/mp4;codecs=avc1.42001f', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m)); let rec;
  try { rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 5e6 } : undefined); } catch (e) { stream.getTracks().forEach(k => k.stop()); throw e; }
  const chunks = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data); const stopped = new Promise(r => rec.onstop = r), total = Math.max(5.5, scene.duration + 1.8) * 1000, text = shareText(kind, d), dark = kind === 'tarot';
  scene.reset(); if (kind === 'frequency') for (const id of ['animal', 'zodiac', 'job', 'mood', 'tarot']) scene.select(id); scene.run({ index }, false); rec.start(200); const t0 = performance.now(); let ok = true;
  await new Promise(done => { const paint = now => { const e = now - t0; if (!alive()) { ok = false; return done(); } if (e > total) return done();
    x.fillStyle = BG[kind]; x.fillRect(0, 0, 720, 1280); x.textAlign = 'center'; const c = scene.canvas, k = Math.min(720 / c.width, 780 / c.height), w = c.width * k, h = c.height * k; x.drawImage(c, (720 - w) / 2, 240 + (780 - h) / 2, w, h);
    x.fillStyle = dark ? '#fff' : '#111'; x.font = `900 62px ${BRAND}`; x.fillText('TODAYLUCK', 360, 105); x.font = `900 50px ${FONT}`; x.fillText(t(kind + 'Short'), 360, 188); x.fillStyle = '#c8f832'; x.fillRect(245, 211, 230, 7); x.fillStyle = dark ? '#fff' : '#111';
    if (e > scene.duration * 1000) { x.globalAlpha = Math.min(1, (e - scene.duration * 1000) / 350); block(x, text, 360, 1075, 640, 34); x.globalAlpha = 1; } x.font = `700 24px ${FONT}`; x.fillText(`${d.date.replaceAll('-', '.')} · ${location.host}`, 360, 1238); requestAnimationFrame(paint); }; requestAnimationFrame(paint); });
  rec.stop(); await stopped; stream.getTracks().forEach(k => k.stop()); return ok ? new Blob(chunks, { type: rec.mimeType || 'video/webm' }) : null;
}
export function reminderFile() {
  const n = new Date(), p = v => String(v).padStart(2, '0'), day = `${n.getFullYear()}${p(n.getMonth() + 1)}${p(n.getDate())}`, stamp = n.toISOString().replace(/[-:]|\.\d+/g, '');
  return new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TODAYLUCK//Daily//EN', 'BEGIN:VEVENT', `UID:daily-${stamp}@todayluck`, `DTSTAMP:${stamp}`, `DTSTART:${day}T090000`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY', `SUMMARY:TODAYLUCK - ${t('drawBtn')}`, `URL:${SITE}/`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:TODAYLUCK', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar' });
}

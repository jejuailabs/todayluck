// 나만의 고유 기호(Sigil) 생성기 — 이름·소원·주제·날짜를 해시해 세상에 하나뿐인 기하학 부적 문양을 그립니다.
function hashStr(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h;
}
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Draws a crisp symmetric talisman sigil (QR-like geometric matrix + outer rings) inside a canvas. */
export function drawSigil(ctx, seed, cx, cy, size = 220, ink = '#a8221e') {
  const rng = mulberry32(hashStr(seed));
  const half = size / 2, cells = 7, step = (size * 0.72) / cells;
  ctx.save();
  ctx.translate(cx, cy);
  // Outer double circle + cardinal ticks
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(2, size * 0.018);
  ctx.beginPath(); ctx.arc(0, 0, half * 0.96, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = Math.max(1.2, size * 0.008);
  ctx.beginPath(); ctx.arc(0, 0, half * 0.86, 0, Math.PI * 2); ctx.stroke();
  for (let k = 0; k < 8; k++) {
    const ang = k * Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * half * 0.86, Math.sin(ang) * half * 0.86);
    ctx.lineTo(Math.cos(ang) * half * 0.96, Math.sin(ang) * half * 0.96);
    ctx.stroke();
  }
  // Symmetric QR-like matrix (mirror left-right for talisman balance)
  ctx.fillStyle = ink;
  const x0 = -(cells * step) / 2, y0 = -(cells * step) / 2;
  const mid = Math.floor(cells / 2);
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c <= mid; c++) {
      if (rng() > 0.46) {
        const px = x0 + c * step + step * 0.14, py = y0 + r * step + step * 0.14, w = step * 0.72;
        ctx.beginPath(); ctx.roundRect(px, py, w, w, w * 0.22); ctx.fill();
        if (c !== mid) {
          const mx = x0 + (cells - 1 - c) * step + step * 0.14;
          ctx.beginPath(); ctx.roundRect(mx, py, w, w, w * 0.22); ctx.fill();
        }
      }
    }
  }
  // Connecting mystic lines between 4 deterministic anchor nodes
  ctx.lineWidth = Math.max(1.6, size * 0.012);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const ax = (Math.floor(rng() * cells) - mid) * step;
    const ay = (Math.floor(rng() * cells) - mid) * step;
    if (i === 0) ctx.moveTo(ax, ay); else ctx.lineTo(ax, ay);
  }
  ctx.stroke();
  ctx.restore();
}

export function sigilCode(seed) {
  return 'TL-' + hashStr(seed).toString(36).toUpperCase().padStart(7, '0').slice(0, 7);
}

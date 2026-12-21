// Turn a photo picked on the phone into a small JPEG the reading API can take. Nothing leaves this device until the person presses measure.
const MAX_SIDE = 1024, QUALITY = 0.82, MAX_SOURCE = 25 * 1024 * 1024, MAX_DATA = 1800000;

const fail = code => Object.assign(new Error(code), { code });
const isImage = file => /^image\//i.test(file.type || '') || /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif)$/i.test(file.name || '');

/** Open the file with EXIF rotation applied: createImageBitmap first, an <img> when that is not available. */
async function open(file) {
  if (typeof createImageBitmap === 'function') {
    try { const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); return { source: bmp, w: bmp.width, h: bmp.height, close: () => bmp.close?.() }; } catch {}
  }
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((resolve, reject) => { const x = new Image(); x.onload = () => resolve(x); x.onerror = () => reject(fail('decode')); x.src = url; });
    return { source: im, w: im.naturalWidth || im.width, h: im.naturalHeight || im.height, close: () => URL.revokeObjectURL(url) };
  } catch (e) { URL.revokeObjectURL(url); throw fail(e.code || 'decode'); }
}

/** Returns { dataUrl, mediaType, width, height }: JPEG at most 1024px on the long side. */
export async function preparePhoto(file) {
  if (!file) throw fail('empty');
  if (!isImage(file)) throw fail('type');
  if (file.size > MAX_SOURCE) throw fail('big');
  const img = await open(file);
  try {
    if (!img.w || !img.h) throw fail('decode');
    let scale = Math.min(1, MAX_SIDE / Math.max(img.w, img.h)), q = QUALITY, dataUrl = '';
    for (let i = 0; i < 4; i++) {
      const w = Math.max(1, Math.round(img.w * scale)), h = Math.max(1, Math.round(img.h * scale));
      const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d'); if (!ctx) throw fail('decode');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); // flatten transparent PNGs onto white
      ctx.drawImage(img.source, 0, 0, w, h);
      dataUrl = canvas.toDataURL('image/jpeg', q);
      if (dataUrl.length <= MAX_DATA) return { dataUrl, mediaType: 'image/jpeg', width: w, height: h };
      q = 0.68; scale *= 0.78;
    }
    throw fail('big');
  } finally { img.close(); }
}

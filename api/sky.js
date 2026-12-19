// Today's people for the map. The same short answer is shared by everyone for ten minutes, so visits do not turn into database reads.
import { firebaseConfig } from '../app/config.js';
import { PLACES } from '../app/places.js';
import { TYPES } from '../app/engine.js';
import { JOBS } from '../app/work.js';
const emu = process.env.FIRESTORE_EMULATOR_HOST, LIMIT = 200;
export const config = { maxDuration: 15 };
export default async function handler(req, res) {
  const bad = () => { res.setHeader('cache-control', 'public, max-age=60'); return res.status(400).json({ error: 'input' }); };
  if (req.method !== 'GET') { res.setHeader('cache-control', 'no-store'); return res.status(405).json({ error: 'method' }); }
  const d = req.query.d, off = typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? Math.abs(Date.parse(d + 'T12:00:00Z') - Date.now()) : NaN;
  if (Object.keys(req.query).length !== 1 || !(off < 48 * 36e5)) return bad();
  try {
    const r = await fetch(`${emu ? `http://${emu}` : 'https://firestore.googleapis.com'}/v1/projects/${emu ? 'demo-todayluck' : firebaseConfig.projectId}/databases/(default)/documents:runQuery`, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(9000), body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'sky' }], where: { fieldFilter: { field: { fieldPath: 'date' }, op: 'EQUAL', value: { stringValue: d } } }, limit: LIMIT } }) });
    if (!r.ok) throw new Error(`sky ${r.status}`);
    const int = v => Number(v?.integerValue), people = (await r.json()).filter(x => x.document).map(({ document: { name, fields: f } }) => ({ id: name.split('/').pop().slice(0, 10), p: f.place?.stringValue, m: f.mode?.stringValue, s: int(f.score), v: (f.stats?.arrayValue?.values || []).map(int), n: int(f.tag), ...(f.el ? { e: int(f.el) } : {}), ...(Object.hasOwn(JOBS, f.job?.stringValue ?? '') ? { j: f.job.stringValue } : {}) }))
      .filter(x => Object.hasOwn(PLACES, x.p) && Object.hasOwn(TYPES, x.m) && x.s >= 1 && x.s <= 100 && x.v.length === 5 && x.v.every(n => n >= 0 && n <= 100) && x.n >= 0 && x.n <= 999 && (x.e === undefined || [0, 1, 2, 3, 4].includes(x.e)));
    res.setHeader('cache-control', emu ? 'no-store' : 'public, max-age=60, s-maxage=600, stale-while-revalidate=600');
    return res.status(200).json({ date: d, people });
  } catch (e) { console.error('sky', e.message); res.setHeader('cache-control', 'no-store'); return res.status(502).json({ error: 'upstream' }); }
}

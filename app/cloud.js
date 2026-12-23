// Google sign-in and Firestore. Loaded only when needed; the app works without it.
import { firebaseConfig, emulator } from './config.js';
import { state, reading, saveQuiet, onChange, mergeDay, mergeMain, replaceState, wipe, setSocial, today, dayOf, isDone, DATE } from './store.js';
import { readsPass } from './plans.js';
import { pillars, stemElement, code, addDays, ELEMENTS } from './engine.js';
import { PLACES } from './places.js';
import { luck } from './luck.js';
import { JOBS } from './work.js';
const SDK = 'https://www.gstatic.com/firebasejs/12.8.0/';
let A, F, auth, db, ready, timer, running = null, pulledFor = ''; // whose cloud copy has been merged in since the page opened
const subs = new Set();
export const cloud = { on: !!firebaseConfig?.apiKey, user: null, status: 'guest', friends: null, answers: null, pokes: [], sent: {}, fresh: false, settled: false, sky: '', gifts: [], gave: {}, pass: null };
export const onCloud = fn => subs.add(fn);
const emit = () => subs.forEach(fn => fn());
const set = status => { cloud.status = status; emit(); };
const isMember = () => !!cloud.user && !cloud.user.isAnonymous;
export const member = isMember;

export function init() {
  if (!cloud.on) return Promise.reject(new Error('cloud-off'));
  return ready ||= (async () => {
    const [app, a, f] = await Promise.all(['app', 'auth', 'firestore-lite'].map(n => import(`${SDK}firebase-${n}.js`)));
    A = a; F = f; const it = app.initializeApp(firebaseConfig); auth = A.getAuth(it); db = F.getFirestore(it);
    if (emulator) { A.connectAuthEmulator(auth, `http://127.0.0.1:${emulator.auth}`, { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', emulator.firestore); }
    await auth.authStateReady(); await adopt(auth.currentUser); cloud.settled = true; emit();
    return true;
  })().catch(e => { ready = null; set('offline'); throw e; });
}
async function adopt(user) {
  cloud.user = user; if (!user || user.isAnonymous) { set('guest'); return; }
  if (state.uid && state.uid !== user.uid) wipe(); // another account's data never leaks into this one
  set('syncing');
  if (readsPass) cloud.pass = (await F.getDoc(ref('passes', user.uid)).catch(() => null))?.data() || null; // a pass the payment server wrote for this account
  try { pulledFor = ''; await push(); await syncSky(); set('synced'); } catch (e) { console.warn('sync', e.code || e.message); set('offline'); }
}
const ref = (...p) => F.doc(db, ...p), col = (...p) => F.collection(db, ...p);

// ---------------------------------------------------------------- account
export async function signIn() {
  await init(); auth.useDeviceLanguage(); const provider = new A.GoogleAuthProvider(); provider.setCustomParameters({ prompt: 'select_account' });
  let user;
  if (auth.currentUser?.isAnonymous) { // keep the guest id so answers already sent stay theirs
    try { user = (await A.linkWithPopup(auth.currentUser, provider)).user; await user.getIdToken(true); }
    catch (e) { const cred = e.code === 'auth/credential-already-in-use' && A.GoogleAuthProvider.credentialFromError(e); if (!cred) throw e; user = (await A.signInWithCredential(auth, cred)).user; }
  } else user = (await A.signInWithPopup(auth, provider)).user;
  if (!state.profile.name && (!state.uid || state.uid === user.uid)) { state.profile.name = String(user.displayName || user.providerData?.[0]?.displayName || '').slice(0, 20); state.dirty.main = Date.now(); }
  await adopt(user); return user;
}
export async function guest() { await init(); if (!auth.currentUser) cloud.user = (await A.signInAnonymously(auth)).user; return auth.currentUser; }
let LF, ldb;
/** The live connection, for the table only: a change arrives by itself, so nobody has to keep asking. */
export async function live(join) {
  await (join ? guest() : init()); LF ||= await import(`${SDK}firebase-firestore.js`); if (!ldb) { ldb = LF.getFirestore(auth.app); if (emulator) LF.connectFirestoreEmulator(ldb, '127.0.0.1', emulator.firestore); }
  return { F: LF, db: ldb, uid: auth.currentUser?.uid || '' };
}
export async function signOut() {
  clearTimeout(timer);
  try { await push(); } catch (e) { console.warn('signout push', e.code || e.message); } // a failed sync must never keep someone signed in
  try { if (A && auth) await A.signOut(auth); } catch (e) { console.warn('signout', e.code || e.message); }
  cloud.user = cloud.pass = null; cloud.gifts = []; cloud.gave = {}; cloud.friends = cloud.answers = null; cloud.pokes = []; cloud.sky = ''; pulledFor = ''; wipe(); set('guest');
}
export const idToken = () => auth.currentUser.getIdToken();

// ---------------------------------------------------------------- sync
const clean = v => JSON.parse(JSON.stringify(v));
async function pull() {
  const uid = cloud.user.uid, [main, days] = await Promise.all([F.getDoc(ref('users', uid)), F.getDocs(F.query(col('users', uid, 'days'), F.where(F.documentId(), '>=', addDays(today(), -800))))]);
  cloud.fresh = !main.exists(); if (main.exists()) mergeMain(main.data()); else state.dirty.main = Date.now();
  if (state.uid !== uid) { state.uid = uid; state.dirty.main = Date.now(); for (const d of Object.keys(state.days)) state.dirty.days[d] = Date.now(); }
  days.forEach(d => { state.days[d.id] = mergeDay(state.days[d.id], d.data()); });
  pulledFor = uid; saveQuiet();
}
export function publicCard() { const p = state.profile, d = today(), day = dayOf(d), el = p.birth ? ELEMENTS[stemElement(pillars(p.birth, p.time, p.zone).day[0])] : ''; return { name: p.name || '', type: p.type || '', axes: p.axes, el, today: isDone('draw') && day?.mode ? { date: d, mode: day.mode, axes: day.axes || [0, 0, 0, 0], q: day.q || '' } : { date: d, mode: '', axes: [0, 0, 0, 0], q: day?.q || '' }, at: Date.now() }; }
async function push() {
  if (!isMember()) return; const uid = cloud.user.uid; if (pulledFor !== uid) await pull(); // never overwrite the cloud with a copy that has not seen it
  const main = state.dirty.main, days = { ...state.dirty.days }, dates = Object.keys(days).filter(d => DATE.test(d) && state.days[d]);
  if (!main && !dates.length) return;
  for (let i = 0; i <= dates.length; i += 400) {
    const b = F.writeBatch(db);
    if (!i) { const { profile, tests, palm, face, love, badges, dreams, given, invite, at } = state; b.set(ref('users', uid), clean({ profile, tests, palm, face, love, badges, dreams, given, invite, at })); b.set(ref('public', uid), clean(publicCard())); }
    for (const d of dates.slice(i, i + 400)) b.set(ref('users', uid, 'days', d), clean(state.days[d]));
    await b.commit(); if (i + 400 >= dates.length) break;
  }
  if (state.dirty.main === main) state.dirty.main = false; for (const d of dates) if (state.dirty.days[d] === days[d]) delete state.dirty.days[d]; saveQuiet();
}
export function flush() { return running ||= (async () => { set('syncing'); try { await push(); await syncSky(); set('synced'); } catch (e) { console.warn('sync', e.code || e.message); set('offline'); } finally { running = null; } })(); }
onChange(() => { if (!isMember()) return; clearTimeout(timer); timer = setTimeout(flush, 900); });
addEventListener('online', () => { if (isMember()) flush(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && isMember() && (state.dirty.main || Object.keys(state.dirty.days).length)) { clearTimeout(timer); flush(); } });

// ---------------------------------------------------------------- the map of today's people
/** The public entry has an id nobody can trace back to the account: the rules recompute it from the private seed. */
async function skyId() { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${cloud.user.uid}/${state.profile.seed}`)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const SKY = 'todayluck-sky';
async function syncSky() {
  const s = state.profile.sky, id = await skyId(); cloud.sky = id.slice(0, 10); let doc = null;
  if (s?.on && PLACES[s.p] && isDone('draw')) { const r = reading(), x = luck(r, Object.keys(dayOf(r.date).done).length, state.profile.seed); doc = { date: r.date, place: s.p, mode: r.mode, score: x.score, stats: x.stats, tag: s.n, el: r.top, ...(s.job && JOBS[state.profile.job] ? { job: state.profile.job } : {}) }; }
  const now = JSON.stringify([id, doc]), was = localStorage.getItem(SKY); if (now === was) return;
  if (doc) await F.setDoc(ref('sky', id), { ...doc, at: F.serverTimestamp() }); else if (s || was?.includes(id)) await F.deleteDoc(ref('sky', id));
  localStorage.setItem(SKY, now);
}

/** Energy sent between people on the map. Both sides are the short map ids, never the account. */
export async function loadGifts() {
  if (!isMember() || !cloud.sky || !state.profile.sky?.on) { cloud.gifts = []; cloud.gave = {}; return; } const me = cloud.sky, d = today();
  const [got, gave] = await Promise.all([F.getDocs(F.query(col('gifts'), F.where('to', '==', me), F.limit(100))), F.getDocs(F.query(col('gifts'), F.where('from', '==', me), F.where('date', '==', d)))]);
  cloud.gifts = got.docs.map(x => x.data()).sort((a, b) => (b.at?.toMillis() || 0) - (a.at?.toMillis() || 0)); cloud.gave = Object.fromEntries(gave.docs.map(x => [x.data().to, x.data().el]));
  for (const x of got.docs) if (x.data().date < addDays(d, -2)) F.deleteDoc(x.ref).catch(() => {});
}
export async function sendGift(to, el) { const from = cloud.sky, date = today(); await F.setDoc(ref('gifts', `${date}_${from}_${to}`), { from, to, date, el, at: F.serverTimestamp() }); cloud.gave = { ...cloud.gave, [to]: el }; }

// ---------------------------------------------------------------- friends
export async function myInvite(renew = false) {
  if (state.invite && !renew) return state.invite;
  const uid = cloud.user.uid, old = state.invite, c = code(12);
  await F.setDoc(ref('invites', c), { owner: uid, name: state.profile.name || '', on: true, at: F.serverTimestamp() });
  if (old) await F.updateDoc(ref('invites', old), { on: false });
  state.invite = c; state.dirty.main = Date.now(); saveQuiet(); await flush(); return c;
}
export async function renameInvite() { if (isMember() && state.invite) await F.updateDoc(ref('invites', state.invite), { name: state.profile.name || '' }).catch(() => {}); }
export async function readInvite(c) { await init(); const d = await F.getDoc(ref('invites', c)); return d.exists() && d.data().on ? { code: c, ...d.data(), mine: d.data().owner === cloud.user?.uid } : null; }
export async function sendAnswer(c, answers, name, rel) {
  const u = await guest(); await F.setDoc(ref('invites', c, 'answers', u.uid), { name: String(name || '').slice(0, 20), a: answers, r: rel, at: F.serverTimestamp() });
  state.given[c] = Date.now(); state.dirty.main = Date.now(); saveQuiet(); if (isMember()) flush();
}
const pair = (a, b) => [a, b].sort().join('_');
export async function connect(c, owner) { const me = cloud.user.uid, id = pair(me, owner); const had = await F.getDoc(ref('links', id)).catch(() => null); if (!had?.exists()) await F.setDoc(ref('links', id), { members: [me, owner].sort(), code: c, at: F.serverTimestamp() }); await loadFriends(); }
async function invites() { const s = await F.getDocs(F.query(col('invites'), F.where('owner', '==', cloud.user.uid))); return s.docs.map(d => d.id); }
export async function loadFriends() {
  await init(); if (!isMember()) return; const me = cloud.user.uid, d = today();
  const [links, codes] = await Promise.all([F.getDocs(F.query(col('links'), F.where('members', 'array-contains', me))), invites()]);
  const answers = (await Promise.all(codes.map(c => F.getDocs(col('invites', c, 'answers'))))).flatMap((s, i) => s.docs.map(x => ({ id: x.id, code: codes[i], ...x.data() })));
  const latest = {}; for (const a of answers) if (!latest[a.id] || (a.at?.toMillis() || 0) > (latest[a.id].at?.toMillis() || 0)) latest[a.id] = a;
  cloud.answers = Object.values(latest).sort((a, b) => (b.at?.toMillis() || 0) - (a.at?.toMillis() || 0));
  const pokes = [], sent = {};
  const friends = await Promise.all(links.docs.map(async l => {
    const uid = l.data().members.find(x => x !== me), [card, ps] = await Promise.all([F.getDoc(ref('public', uid)).catch(() => null), F.getDocs(F.query(col('links', l.id, 'pokes'), F.where('date', '>=', new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10)))).catch(() => null)]);
    const c = card?.exists() ? card.data() : { name: '', type: '', el: '', axes: [0, 0, 0, 0], today: {} };
    ps?.forEach(p => { const x = p.data(); if (x.from === me) { if (x.date === d) sent[uid] = x.el; } else pokes.push({ ...x, id: p.id, name: c.name }); }); return { uid, link: l.id, ...c };
  }));
  cloud.friends = friends.sort((a, b) => (b.at || 0) - (a.at || 0)); cloud.pokes = pokes; cloud.sent = sent; const won = setSocial({ answers: cloud.answers.length, friends: friends.length }); emit(); return won;
}
export async function poke(uid, el) { const me = cloud.user.uid, d = today(); await F.setDoc(ref('links', pair(me, uid), 'pokes', `${d}_${me}`), { from: me, date: d, el, at: F.serverTimestamp() }); cloud.sent[uid] = el; emit(); }
async function drop(link) { const ps = await F.getDocs(col('links', link, 'pokes')); for (const p of ps.docs) await F.deleteDoc(p.ref); await F.deleteDoc(ref('links', link)); }
export async function unfriend(link) { await drop(link); await loadFriends(); }

// ---------------------------------------------------------------- leaving
export async function removeAccount() {
  const u = auth.currentUser, uid = u.uid; clearTimeout(timer);
  if (Date.now() - Date.parse(u.metadata.lastSignInTime) > 4 * 60000) await A.reauthenticateWithPopup(u, new A.GoogleAuthProvider()); // the server refuses old sessions, so check before deleting anything
  const links = await F.getDocs(F.query(col('links'), F.where('members', 'array-contains', uid))); for (const l of links.docs) await drop(l.id);
  for (const c of await invites()) { const an = await F.getDocs(col('invites', c, 'answers')); for (const a of an.docs) await F.deleteDoc(a.ref); await F.deleteDoc(ref('invites', c)); }
  for (const c of Object.keys(state.given)) await F.deleteDoc(ref('invites', c, 'answers', uid)).catch(() => {});
  const days = await F.getDocs(col('users', uid, 'days')); for (let i = 0; i < days.docs.length; i += 400) { const b = F.writeBatch(db); days.docs.slice(i, i + 400).forEach(d => b.delete(d.ref)); await b.commit(); }
  const mine = (await skyId()).slice(0, 10); for (const k of ['to', 'from']) { const g = await F.getDocs(F.query(col('gifts'), F.where(k, '==', mine))); for (const x of g.docs) await F.deleteDoc(x.ref); }
  await F.deleteDoc(ref('sky', await skyId())).catch(() => {}); localStorage.removeItem(SKY);
  await F.deleteDoc(ref('public', uid)); await F.deleteDoc(ref('users', uid)); await A.deleteUser(u);
  cloud.user = null; cloud.friends = cloud.answers = null; cloud.pokes = []; wipe(); replaceState({}); set('guest');
}

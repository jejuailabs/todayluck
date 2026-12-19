// Public web configuration. These values identify the project; access is decided by firestore.rules.
export const firebaseConfig = {
  apiKey: 'AIzaSyBytKIaq5Q4yfHhmmqQB3ooKrt6SS2re2I', authDomain: 'geo-math-lab-2612.firebaseapp.com',
  projectId: 'geo-math-lab-2612', appId: '1:136944999045:web:8757f08ee0229c448d27ec',
};
// Local tests only: ?emu=1 on localhost talks to the emulators instead of the real project.
const local = typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname);
if (local && new URLSearchParams(location.search).has('emu')) try { sessionStorage.setItem('emu', '1'); } catch {}
export const emulator = local && sessionStorage.getItem('emu') ? { auth: 9099, firestore: 8180 } : null;
if (emulator) Object.assign(firebaseConfig, { apiKey: 'demo', authDomain: 'localhost', projectId: 'demo-todayluck', appId: 'demo' });

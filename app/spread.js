// Two or three cards: shuffle, fan out, pick, fly to the place and turn over.
import { today, state } from './store.js';
import { rng } from './engine.js';
import { A } from './views.js';
/** The cards a person gets for a topic are fixed for the day, like the single card. */
export function drawCards(n, topic) { const r = rng(`${state.profile.seed}/${today()}/spread${n}/${topic}`), deck = Array.from({ length: 22 }, (_, i) => i); for (let i = 21; i; i--) { const j = Math.floor(r() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } return deck.slice(0, n); }
const wait = ms => new Promise(r => setTimeout(r, ms)), face = n => `${A}tarot/${String(n).padStart(2, '0')}.webp`, SMALL = .62, COUNT = 11;

export function startSpread(stage, cards, { done, onPick, onReady, onFinish, label }) {
  const fan = stage.querySelector('.fan'), slots = [...stage.querySelectorAll('.slot i')], speed = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
  let alive = true, picked = 0, turned = 0, ready = false, all = [];
  cards.forEach(c => { new Image().src = face(c); }); // so a card never turns over blank
  const center = el => { const a = stage.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; };
  const at = ([x, y], more = '') => `translate(${x}px,${y}px) translate(-50%,-50%) ${more}`;
  const place = (el, tf, ms = 0, delay = 0, ease = 'cubic-bezier(.2,.8,.2,1)') => { el.style.transition = ms * speed ? `transform ${ms}ms ${ease} ${delay}ms,opacity 400ms` : 'none'; el.style.transform = tf; };
  const pile = (i, dx = 0, turn = 0) => { const [x, y] = center(fan); return at([x + dx + i * .7, y - i * .9], `rotate(${turn}deg) scale(${SMALL})`); };
  const inFan = i => { const [x, y] = center(fan), u = i / (COUNT - 1) * 2 - 1, size = all[0].el.offsetWidth * SMALL, half = Math.min((stage.clientWidth - size) / 2 - 20, size * 4.1); return at([x + u * half, y - 8 + u * u * 22], `rotate(${u * 13}deg) scale(${SMALL})`); };
  const toSlot = i => at(center(slots[i]));
  const add = front => { const el = document.createElement('button'); el.type = 'button'; el.className = 'sp-card'; el.setAttribute('aria-label', label); el.innerHTML = '<span class="sp-turn"><span class="sp-back"></span><span class="sp-front"></span></span>'; if (front !== undefined) el.querySelector('.sp-front').style.backgroundImage = `url(${face(front)})`; stage.append(el); return el; };
  const layout = () => { if (done || ready) all.forEach((c, i) => place(c.el, c.slot === undefined ? inFan(i) : toSlot(c.slot))); };
  const watch = new ResizeObserver(() => { if (width !== stage.clientWidth) { width = stage.clientWidth; layout(); } }); let width = stage.clientWidth;

  async function take(c) {
    if (!ready || c.slot !== undefined || picked >= cards.length) return; const i = picked++; c.slot = i; c.el.disabled = true; navigator.vibrate?.(12);
    c.el.querySelector('.sp-front').style.backgroundImage = `url(${face(cards[i])})`; c.el.style.zIndex = 40 + i; place(c.el, toSlot(i), 820, 0, 'cubic-bezier(.3,.05,.15,1)'); onPick(cards.length - picked);
    if (picked === cards.length) all.forEach((x, k) => { if (x.slot === undefined) { x.el.disabled = true; x.el.style.opacity = 0; const [a, b] = center(fan); place(x.el, at([a, b + 90 + k * 3], 'scale(.5)'), 700, k * 18); } });
    await wait(760 * speed); if (!alive) return; c.el.classList.add('open'); slots[i].parentNode.classList.add('lit'); navigator.vibrate?.(20);
    await wait(900 * speed); if (alive && ++turned === cards.length) { stage.classList.add('dealt'); await wait(500 * speed); if (alive) onFinish(); }
  }
  (async () => {
    watch.observe(stage);
    if (done) { stage.classList.add('dealt'); all = cards.map((n, i) => ({ el: add(n), slot: i })); all.forEach(c => { c.el.disabled = true; c.el.classList.add('open', 'still'); }); slots.forEach(s => s.parentNode.classList.add('lit')); layout(); return; }
    all = Array.from({ length: COUNT }, () => ({ el: add() })); all.forEach((c, i) => { place(c.el, pile(i)); c.el.onclick = () => take(c); });
    await wait(250 * speed); if (!alive) return;
    for (let k = 0; k < 2 && speed; k++) { all.forEach((c, i) => place(c.el, pile(i, i % 2 ? 62 : -62, i % 2 ? 7 : -7), 230, i * 8)); await wait(330); if (!alive) return; all.forEach((c, i) => place(c.el, pile(i), 230, i * 10)); await wait(340); if (!alive) return; }
    all.forEach((c, i) => place(c.el, inFan(i), 760, i * 34)); await wait(1050 * speed); if (!alive) return; ready = true; stage.classList.add('ready'); onReady();
  })();
  return { dispose() { alive = false; watch.disconnect(); } };
}

// Today's Fashion Charm Shop (#shop): 500-won daily digital charm and 1,000-won personalised charm + gift package.
// Payments are NOT connected yet (plans.js CHARM_SKUS paid:false): buying opens a clean confirmation sheet with a beta
// notice, a free watermarked sample preview and a working gift-card draft / shareable gift link. startCharmCheckout is
// the single adapter where a PG (TossPayments / PortOne / KakaoPay) plugs in later.
import { t, L, lang, fmtDate } from './i18n.js';
import { state, today, reading } from './store.js';
import { CHARM_SKUS } from './plans.js';
import { CHARMS, picks, charmData, charmOk } from './charm.js';
import { prepare, paint } from './charm.js';
import { SITE, download } from './media.js';
import { ELEMENTS, ELEMENT_COLOR } from './engine.js';

const ORDER_KEY = 'todayluck-shop-order', DRAFT_KEY = 'todayluck-shop-draft';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let root = null, opts = {}, sel = '', modal = { sku: 'charm500', charm: '', owner: '', recipient: '', from: '', note: '', canvas: null }, openedForHash = '';

const item = id => L.charm.items[id] || ['', '', '', ''];
const defaultPick = () => { const p = picks(); return p[0] || Object.keys(CHARMS)[0]; };
const savedDraft = () => { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch { return null; } };
const safeHash = () => { try { return decodeURIComponent(location.hash.slice(1) || ''); } catch { return location.hash.slice(1) || ''; } };

/** Gift link: /#shop?gift=<charm>&to=<name>&from=<sender>&note=<cheer> — opening it prefills the 1,000-won gift sheet. */
export function giftLink(charmId, recipient = '', note = '', from = '') {
  const base = lang === 'ko' ? `${SITE}/` : `${SITE}/?l=${lang}`;
  return `${base}#shop?gift=${encodeURIComponent(charmId)}&to=${encodeURIComponent(recipient)}&note=${encodeURIComponent(note)}${from ? `&from=${encodeURIComponent(from)}` : ''}`;
}
function hashGift() {
  const h = safeHash(), i = h.indexOf('?'); if (!h.startsWith('shop') || i < 0) return null;
  const q = new URLSearchParams(h.slice(i + 1)), charm = q.get('gift') || '';
  if (!charmOk(charm) || charm === 'own') return null;
  return { charm, to: String(q.get('to') || '').slice(0, 12), from: String(q.get('from') || '').slice(0, 12), note: String(q.get('note') || '').slice(0, 40) };
}

/** The single payment adapter. Nothing is charged while CHARM_SKUS[sku].paid is false. */
export async function startCharmCheckout({ sku = 'charm500', recipient = '', note = '', charmId = '', from = '', owner = '', wish = '', ai = false } = {}) {
  const id = CHARM_SKUS[sku] ? sku : 'charm500', info = CHARM_SKUS[id];
  const order = { sku: id, amount: info.price, currency: info.currency, charmId: charmOk(charmId) && charmId !== 'own' ? charmId : defaultPick(), recipient: String(recipient || '').trim().slice(0, 12), owner: String(owner || '').trim().slice(0, 12), from: String(from || '').trim().slice(0, 12), note: String(note || '').trim().slice(0, 40), wish: String(wish || '').trim().slice(0, 100), ai: !!ai, at: Date.now() };
  // --- Payment boundary -----------------------------------------------------------------------------
  // When a provider is connected (TossPayments / PortOne / KakaoPay), create the order on the server and hand
  // over here, e.g.  if (info.paid) return window.TODAYLUCK_PAY.checkout(order);
  // Never charge on the client or mark paid without the server confirmation.
  if (info.paid && typeof window !== 'undefined' && typeof window.TODAYLUCK_PAY?.checkout === 'function') return window.TODAYLUCK_PAY.checkout(order);
  try { localStorage.setItem(ORDER_KEY, JSON.stringify(order)); } catch {}
  return { status: 'preview', paid: false, amount: info.price, currency: info.currency, order };
}

// ---------------------------------------------------------------- page
function page() {
  const r = reading(), el = ELEMENTS[r.top], ps = picks(), g = hashGift(), draft = savedDraft();
  const mood = state.days[today()]?.mood, type = state.profile.type;
  const meta = [fmtDate(today()), type, mood ? t('moods')[mood - 1] : ''].filter(Boolean).join(' · ');
  const chosen = item(sel);
  return `<section class="subpage shop-page">
    <nav class="breadcrumb"><a href="#me">${esc(t('navMe'))}</a><span>›</span><span>${esc(t('shTitle'))}</span></nav>
    <p class="eyebrow">${esc(t('shEyebrow'))}</p>
    <h1 class="subpage-title">${esc(t('shTitle'))}</h1>
    <p class="subpage-lead">${esc(t('shLead'))}</p>
    ${g ? `<section class="card shop-gift-banner"><b>${esc(g.from ? t('shGiftArrived', { x: g.from }) : g.to ? t('shGiftArrived', { x: g.to }) : t('shGiftArrivedNoName'))}</b><p>${esc(item(g.charm)[0])} · ${esc(item(g.charm)[1])}</p><button type="button" class="primary-button small-button" data-shop-buy="charm1000">${esc(t('shLine1000'))} ${esc(t('shPrice1000'))} · ${esc(t('shChooser'))}</button></section>` : ''}
    <section class="card shop-energy">
      <span class="shop-el-dot" style="background:${ELEMENT_COLOR[el]}" aria-hidden="true"></span>
      <div class="shop-energy-copy"><small>${esc(t('shEnergy'))}</small><strong>${esc(t('shEnergyLead', { el: L.elements[el] }))}</strong><span>${esc(meta)}</span></div>
    </section>
    <a class="card charm-ai-link" href="#charm"><img src="daily-play/assets/charm/tl-seal.webp" alt="" width="52" height="52" style="width:52px;height:52px;object-fit:contain;flex-shrink:0"><span><small>${esc(t('aiBadge'))}</small><b>${esc(t('aiTitle'))}</b><span>${esc(t('shAiLinkLead'))}</span></span><em aria-hidden="true">›</em></a>
    <div class="shop-lines">${['charm500', 'charm1000'].map(lineCard).join('')}</div>
    <section class="card shop-pick">
      <header class="shop-pick-head"><h2>${esc(t('shPick'))}</h2><strong id="shopPickedName">${esc(chosen[0])}</strong></header>
      <p class="muted">${esc(t('shPickHint'))}</p>
      <div class="shop-grid">${Object.keys(CHARMS).map(id => `<button type="button" data-shop-pick="${id}" aria-pressed="${id === sel}" style="--p:${CHARMS[id][1]}"><img src="daily-play/assets/charm/${id}-s.webp" alt="" loading="lazy"><span>${esc(item(id)[0])}</span></button>`).join('')}</div>
      <p class="shop-sel-line" id="shopSelLine">${esc(chosen[1])}</p>
    </section>
    ${draft?.recipient ? `<p class="muted shop-draft-hint">✎ ${esc(t('shCardTitle'))} · ${esc(draft.recipient)}${draft.from ? ` · from ${esc(draft.from)}` : ''} — ${esc(draft.note || '')}</p>` : ''}
    <p class="fine-print">${esc(t('shDigitalNote'))} · ${esc(t('shSampleNote'))}</p>
  </section>`;
}

function lineCard(sku) {
  const daily = sku === 'charm500', p = daily ? 'shPrice500' : 'shPrice1000';
  return `<article class="shop-line ${daily ? 'daily' : 'gift'}" data-sku="${sku}">
    <header class="shop-line-head">
      <span class="shop-badge">${esc(t(daily ? 'shKindDaily' : 'shKindGift'))}</span>
      <h2>${esc(t(daily ? 'shLine500' : 'shLine1000'))}</h2>
      <p class="shop-price"><strong>${esc(t(p))}</strong><small>${esc(t('shBetaTag'))}</small></p>
    </header>
    <p class="shop-desc">${esc(t(daily ? 'shLine500Desc' : 'shLine1000Desc'))}</p>
    <ul class="shop-feats">${[1, 2, 3].map(n => `<li>${esc(t((daily ? 'shLine500F' : 'shLine1000F') + n))}</li>`).join('')}</ul>
    <div class="button-row shop-line-actions">
      <button type="button" class="primary-button small-button" data-shop-buy="${sku}">${esc(t(daily ? 'shBuy500' : 'shBuy1000'))}</button>
      <button type="button" class="secondary-button small-button" data-shop-sample="${sku}">${esc(t('shSample'))}</button>
    </div>
  </article>`;
}

// ---------------------------------------------------------------- confirmation / preview sheet
function syncModalFromDom() {
  const d = typeof document === 'undefined' ? null : document;
  const c = d?.querySelector('#shopCharm'), r = d?.querySelector('#shopRecipient'), n = d?.querySelector('#shopNote'), o = d?.querySelector('#shopOwner'), f = d?.querySelector('#shopFrom');
  if (c && charmOk(c.value)) modal.charm = c.value;
  if (r) modal.recipient = r.value.trim().slice(0, 12);
  if (n) modal.note = n.value.trim().slice(0, 40);
  if (o) modal.owner = o.value.trim().slice(0, 12);
  if (f) modal.from = f.value.trim().slice(0, 12);
}

function openCheckout(sku = 'charm500', pre = null) {
  const id = CHARM_SKUS[sku] ? sku : 'charm500', daily = id === 'charm500', draft = savedDraft() || {};
  modal = { sku: id, charm: pre?.charm && charmOk(pre.charm) ? pre.charm : sel || defaultPick(), owner: pre?.owner ?? draft.owner ?? '', recipient: pre?.recipient ?? draft.recipient ?? '', from: pre?.from ?? draft.from ?? '', note: pre?.note ?? draft.note ?? '', canvas: null };
  const rec = picks()[0];
  const html = `<h2 id="dialogTitle">${esc(t('shCheckoutTitle'))}</h2>
  <div class="shop-checkout" data-sku="${id}">
    <p class="muted shop-checkout-lead">${esc(t('shCheckoutLead'))}</p>
    <div class="shop-summary">
      <div class="shop-summary-head"><span class="shop-badge">${esc(t(daily ? 'shKindDaily' : 'shKindGift'))}</span><b>${esc(t(daily ? 'shLine500' : 'shLine1000'))}</b><strong class="shop-price-big">${esc(t(daily ? 'shPrice500' : 'shPrice1000'))}</strong></div>
      <p class="shop-desc">${esc(t(daily ? 'shLine500Desc' : 'shLine1000Desc'))}</p>
      <p class="shop-digital">${esc(t('shDigitalNote'))}</p>
    </div>
    <div class="form-grid shop-form">
      <label class="${daily ? 'wide' : ''}">${esc(t('shCharmPick'))}<select id="shopCharm">${Object.keys(CHARMS).map(c => `<option value="${c}" ${c === modal.charm ? 'selected' : ''}>${esc(item(c)[0])}${c === rec ? ` · ${esc(t('shAutoPick'))}` : ''}</option>`).join('')}</select></label>
      ${daily ? `<label class="wide">${esc(t('shOwner'))}<input id="shopOwner" maxlength="12" autocomplete="off" value="${esc(modal.owner)}" placeholder="${esc(t('shOwnerPh'))}"></label>`
      : `<label class="req">${esc(t('shRecipient'))} <b aria-hidden="true">*</b><input id="shopRecipient" maxlength="12" autocomplete="off" required aria-required="true" value="${esc(modal.recipient)}" placeholder="${esc(t('shRecipientPh'))}"></label>
      <label>${esc(t('shFrom'))}<input id="shopFrom" maxlength="12" autocomplete="off" value="${esc(modal.from)}" placeholder="${esc(t('shFromPh'))}"></label>
      <label class="wide">${esc(t('shNote'))}<input id="shopNote" maxlength="40" autocomplete="off" value="${esc(modal.note)}" placeholder="${esc(t('shNotePh'))}"></label>`}
    </div>
    <div class="shop-prep" role="note"><b>${esc(t('shPayPrep'))}</b><p>${esc(t('shPayPrepDesc'))}</p></div>
    <div id="shopPreview" class="shop-preview" hidden></div>
    <div id="shopCard" class="shop-card" hidden></div>
    <div class="button-row shop-actions">
      <button type="button" class="primary-button small-button" data-shop-action="preview">${esc(t('shSample'))}</button>
      ${daily ? '' : `<button type="button" class="secondary-button small-button" data-shop-action="card">${esc(t('shMakeCard'))}</button>`}
      <button type="button" class="secondary-button small-button" data-shop-action="reserve">${esc(t('shReserve'))}</button>
    </div>
    <p class="muted shop-sample-note">${esc(t('shSampleNote'))}</p>
    <div class="shop-close-row"><button type="button" class="text-link" data-shop-action="close">${esc(t('close'))}</button></div>
  </div>`;
  opts.open?.(html);
}

async function renderPreview() {
  const box = typeof document === 'undefined' ? null : document.getElementById('shopPreview'); if (!box) return;
  const cid = modal.charm, gift = modal.sku === 'charm1000';
  box.hidden = false; box.innerHTML = `<p class="muted shop-preview-wait">${esc(t('shPreviewMaking'))}</p>`;
  try {
    const d = charmData(cid, '', gift ? { gift: true, recipient: modal.recipient, note: modal.note, from: modal.from } : { owner: modal.owner });
    const ready = await prepare(d);
    const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1920; canvas.className = 'shop-canvas'; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', item(cid)[0]);
    paint(canvas.getContext('2d'), ready, 1);
    modal.canvas = canvas;
    box.innerHTML = `<h3>${esc(t('shPreview'))} · ${esc(item(cid)[0])}</h3><div class="shop-canvas-wrap"></div><div class="button-row shop-preview-actions"><button type="button" class="secondary-button small-button" data-shop-action="save-sample">${esc(t('shSampleSave'))}</button></div>`;
    box.querySelector('.shop-canvas-wrap').append(canvas);
  } catch { modal.canvas = null; box.innerHTML = `<p class="shop-err" role="alert">${esc(t('shPreviewFail'))}</p>`; }
}

function sampleBlob() {
  return new Promise(res => {
    const src = modal.canvas; if (!src) return res(null);
    const c = document.createElement('canvas'); c.width = 540; c.height = 960; const x = c.getContext('2d');
    x.drawImage(src, 0, 0, 540, 960);
    x.save(); x.translate(270, 480); x.rotate(-.5); x.globalAlpha = .6; x.fillStyle = '#141953'; x.fillRect(-420, -44, 840, 88);
    x.globalAlpha = 1; x.fillStyle = '#ffffff'; x.font = '900 38px Impact,"Arial Black",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TODAYLUCK · SAMPLE', 0, 2); x.restore();
    c.toBlob(b => res(b), 'image/png');
  });
}

function draftText() {
  const name = item(modal.charm)[0];
  if (modal.from) return modal.note ? t('shGiftMsgFrom', { to: modal.recipient, from: modal.from, charm: name, note: modal.note }) : t('shGiftMsgFromNoNote', { to: modal.recipient, from: modal.from, charm: name });
  return modal.note ? t('shGiftMsg', { to: modal.recipient, charm: name, note: modal.note }) : t('shGiftMsgNoNote', { to: modal.recipient, charm: name });
}

function renderCard() {
  const box = document.getElementById('shopCard'); if (!box) return;
  if (!modal.recipient) { opts.toast?.(t('shNeedRecipient')); document.getElementById('shopRecipient')?.focus(); return; }
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ sku: modal.sku, charm: modal.charm, owner: modal.owner, recipient: modal.recipient, from: modal.from, note: modal.note, at: Date.now() })); } catch {}
  if (root) root.innerHTML = page(); // refresh the draft hint behind the sheet
  const link = giftLink(modal.charm, modal.recipient, modal.note, modal.from), msg = draftText();
  box.hidden = false;
  box.innerHTML = `<h3>${esc(t('shCardTitle'))}</h3>
    <div class="shop-giftcard"><small>${esc(t('shCardNote'))}</small><p>${esc(msg)}</p><label class="field">${esc(t('shGiftLinkLabel'))}<textarea readonly rows="2">${esc(link)}</textarea></label></div>
    <div class="button-row shop-card-actions"><button type="button" class="secondary-button small-button" data-shop-action="copy">${esc(t('shCopy'))}</button><button type="button" class="secondary-button small-button" data-shop-action="share-gift">${esc(t('shShare'))}</button></div>`;
  opts.toast?.(t('shDraftSaved'));
  renderPreview();
}

async function copyDraft() {
  const text = `${draftText()}\n${giftLink(modal.charm, modal.recipient, modal.note, modal.from)}`;
  try { await navigator.clipboard.writeText(text); opts.toast?.(t('shCopied')); }
  catch { const ta = document.querySelector('#shopCard textarea'); if (ta) { ta.focus(); ta.select(); try { document.execCommand('copy'); opts.toast?.(t('shCopied')); } catch {} } }
}

async function saveSample() {
  const b = await sampleBlob(); if (!b) return renderPreview();
  const name = `TODAYLUCK_${modal.charm}_${modal.sku === 'charm1000' ? 'gift_' : ''}sample.png`;
  download(b, name); opts.toast?.(t('shSampleSave'));
}

async function reserve() {
  syncModalFromDom();
  const res = await startCharmCheckout({ sku: modal.sku, recipient: modal.recipient, note: modal.note, charmId: modal.charm, from: modal.from, owner: modal.owner });
  if (res?.status === 'preview') opts.toast?.(t('shReserved'));
}

// ---------------------------------------------------------------- events
function updatePick(id) {
  if (!charmOk(id) || id === 'own') return;
  sel = id;
  root?.querySelectorAll('[data-shop-pick]').forEach(b => b.setAttribute('aria-pressed', b.dataset.shopPick === id));
  const n = root?.querySelector('#shopPickedName'), l = root?.querySelector('#shopSelLine');
  if (n) n.textContent = item(id)[0];
  if (l) l.textContent = item(id)[1];
}

function onClick(e) {
  const el = e.target.closest?.('[data-shop-buy],[data-shop-sample],[data-shop-pick],[data-shop-action]'); if (!el) return;
  if (el.dataset.shopBuy) { const g = hashGift(); return openCheckout(el.dataset.shopBuy, g ? { charm: g.charm, recipient: g.to, note: g.note, from: g.from } : null); }
  if (el.dataset.shopSample) { openCheckout(el.dataset.shopSample); return renderPreview(); }
  if (el.dataset.shopPick) return updatePick(el.dataset.shopPick);
  if (el.dataset.shopAction) {
    switch (el.dataset.shopAction) {
      case 'preview': syncModalFromDom(); return renderPreview();
      case 'save-sample': return saveSample();
      case 'card': syncModalFromDom(); return renderCard();
      case 'copy': return copyDraft();
      case 'share-gift': syncModalFromDom(); return opts.share?.(draftText(), giftLink(modal.charm, modal.recipient, modal.note, modal.from));
      case 'reserve': return reserve();
      case 'close': return opts.close?.();
    }
  }
}

/** Mount the shop on the app root. Returns { dispose }. */
export function play(el, o = {}) {
  root = el; opts = o;
  const g = hashGift();
  if (g) sel = g.charm; else if (!charmOk(sel) || sel === 'own') sel = defaultPick();
  root.innerHTML = page();
  document.addEventListener('click', onClick);
  if (g && openedForHash !== location.hash) {
    openedForHash = location.hash;
    requestAnimationFrame(() => openCheckout('charm1000', { charm: g.charm, recipient: g.to, note: g.note, from: g.from }));
  }
  return { dispose() { document.removeEventListener('click', onClick); root = null; } };
}

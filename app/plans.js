// What is free and what needs a pass. To start charging, set paid: true here. The AI endpoint checks the same list.
// A pass is the document passes/{uid} = { until: <milliseconds> }, written only by the future payment server: firestore.rules lets nobody else write it.
// Digital fashion charms (shop): 500-won daily charm, 1,000-won personalised + gift package (also the SKU behind the AI
// custom charm's engraving · gift · TL seal output). No payment provider is connected yet,
// so paid stays false and the shop runs as a preview; connect TossPayments / PortOne / KakaoPay through startCharmCheckout in shop.js.
/** Prices are hidden for now. false: no price, buy button or payment notice anywhere, the shop is closed (its links lead to
    the charm workshop or open the gift envelope) and the full report shows its free preview only. true brings them all back;
    the search texts (locales/seo-*, index.html, llms.txt) were edited by hand and need their price lines again. */
export const SHOW_PRICES = false;
export const CHARM_SKUS = {
  charm500: { id: 'charm500', price: 500, currency: 'KRW', kind: 'daily', digital: true, paid: false },
  charm1000: { id: 'charm1000', price: 1000, currency: 'KRW', kind: 'gift', digital: true, paid: false },
};
// The composite AI report (#report/full). Price lives here so it can be changed in one place. While paid is false no
// payment provider is connected: the page runs as a beta preview (free sample chapter + payment-opening sheet through
// startReportCheckout in report.js). A pass written to passes/{uid} = { fullReport: { until: <ms> } } — or the shared
// { until: <ms> } — unlocks the full report right away, and setting paid:true hands over to window.TODAYLUCK_PAY.
export const REPORT_SKU = { id: 'fullReport', price: 1900, currency: 'KRW', paid: false };
export const FEATURES = {
  spread2: { paid: false }, spread3: { paid: false },
  charm500: { paid: CHARM_SKUS.charm500.paid }, charm1000: { paid: CHARM_SKUS.charm1000.paid },
  fullReport: { paid: REPORT_SKU.paid, gated: true },
};
export const needsPass = id => !!FEATURES[id]?.paid;
export const anyPaid = Object.values(FEATURES).some(f => f.paid);
export const allowed = (id, pass) => !needsPass(id) || (pass?.until || 0) > Date.now();
/** Price for a charm SKU in its currency, or 0 for an unknown SKU. */
export const charmPrice = sku => CHARM_SKUS[sku]?.price ?? 0;
/** Milliseconds until which a pass document opens the full report: its own field or the shared until, whichever is later. */
export const reportUntil = pass => { const own = Number(pass?.fullReport?.until) || 0, shared = Number(pass?.until) || 0, n = Math.max(own, shared); return Number.isFinite(n) ? n : 0; };
/** True when the account already holds a pass that opens the full report (written by the payment server). */
export const reportEntitled = (pass, now = Date.now()) => reportUntil(pass) > now;
/** Whether a signed-in device should read passes/{uid}: any paid feature, or the gated full-report beta. */
export const readsPass = anyPaid || !!FEATURES.fullReport?.gated;

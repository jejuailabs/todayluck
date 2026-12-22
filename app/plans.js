// What is free and what needs a pass. To start charging, set paid: true here. The AI endpoint checks the same list.
// A pass is the document passes/{uid} = { until: <milliseconds> }, written only by the future payment server: firestore.rules lets nobody else write it.
// Digital fashion charms (shop): 500-won daily charm, 1,000-won personalised + gift package (also the SKU behind the AI
// custom charm's engraving · gift · TL seal output). No payment provider is connected yet,
// so paid stays false and the shop runs as a preview; connect TossPayments / PortOne / KakaoPay through startCharmCheckout in shop.js.
export const CHARM_SKUS = {
  charm500: { id: 'charm500', price: 500, currency: 'KRW', kind: 'daily', digital: true, paid: false },
  charm1000: { id: 'charm1000', price: 1000, currency: 'KRW', kind: 'gift', digital: true, paid: false },
};
export const FEATURES = {
  spread2: { paid: false }, spread3: { paid: false },
  charm500: { paid: CHARM_SKUS.charm500.paid }, charm1000: { paid: CHARM_SKUS.charm1000.paid },
};
export const needsPass = id => !!FEATURES[id]?.paid;
export const anyPaid = Object.values(FEATURES).some(f => f.paid);
export const allowed = (id, pass) => !needsPass(id) || (pass?.until || 0) > Date.now();
/** Price for a charm SKU in its currency, or 0 for an unknown SKU. */
export const charmPrice = sku => CHARM_SKUS[sku]?.price ?? 0;

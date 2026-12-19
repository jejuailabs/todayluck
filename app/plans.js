// What is free and what needs a pass. To start charging, set paid: true here. The AI endpoint checks the same list.
// A pass is the document passes/{uid} = { until: <milliseconds> }, written only by the future payment server: firestore.rules lets nobody else write it.
export const FEATURES = { spread2: { paid: false }, spread3: { paid: false } };
export const needsPass = id => !!FEATURES[id]?.paid;
export const anyPaid = Object.values(FEATURES).some(f => f.paid);
export const allowed = (id, pass) => !needsPass(id) || (pass?.until || 0) > Date.now();

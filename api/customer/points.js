const { getDatabase, getCustomer } = require("../_lib/firebase.cjs");
const { send, sameOrigin } = require("../_lib/http.cjs");

module.exports = async function customerPoints(req, res) {
  if (req.method !== "GET") return send(res, 405, { error: "Método no permitido." });
  if (!sameOrigin(req)) return send(res, 403, { error: "Solicitud no permitida." });
  let user;
  try { user = await getCustomer(req, true); }
  catch (error) { return send(res, 401, { error: error.message === "AUTH_REQUIRED" ? "Inicia sesión para continuar." : "La sesión venció. Vuelve a ingresar." }); }
  try {
    const now = Date.now(), db = getDatabase();
    const [lotsSnapshot, ordersSnapshot] = await Promise.all([
      db.collection("customerPoints").doc(user.uid).collection("lots").where("expiresAt", ">", new Date(now)).get(),
      db.collection("orders").where("customerUid", "==", user.uid).limit(30).get()
    ]);
    const points = lotsSnapshot.docs.reduce((sum, doc) => sum + Math.max(0, Number(doc.data().remaining || 0)), 0);
    const orders = ordersSnapshot.docs.map((doc) => { const order = doc.data(); return { id: doc.id, folio: order.folio, total: order.total, status: order.status, createdAt: order.createdAt?.toDate?.().toISOString() || null }; }).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")).slice(0, 30);
    return send(res, 200, { points, redeemable: points >= 35, value: points * 0.5, minimumRedemption: 35, pointValue: 0.5, expiresInMonths: 6, orders });
  } catch (error) {
    console.error("customer_points_failed", error?.message || "unknown");
    return send(res, 503, { error: "No se pudo cargar tu saldo." });
  }
};

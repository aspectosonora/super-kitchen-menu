const { getDatabase, Timestamp } = require("../_lib/firebase.cjs");
const { send, sameOrigin } = require("../_lib/http.cjs");
const { isAdmin } = require("../_lib/admin-session.cjs");

module.exports = async function adminCustomer(req, res) {
  if (req.method !== "GET") return send(res, 405, { error: "Método no permitido." });
  if (!sameOrigin(req)) return send(res, 403, { error: "Solicitud no permitida." });
  if (!isAdmin(req)) return send(res, 401, { error: "Inicia sesión para continuar." });
  const uid = String(req.query?.uid || "");
  if (!/^[A-Za-z0-9:_-]{8,128}$/.test(uid)) return send(res, 400, { error: "Cliente inválido." });
  try {
    const db = getDatabase();
    const [profileSnapshot, lotsSnapshot, ordersSnapshot] = await Promise.all([
      db.collection("customers").doc(uid).get(),
      db.collection("customerPoints").doc(uid).collection("lots").where("expiresAt", ">", Timestamp.now()).get(),
      db.collection("orders").where("customerUid", "==", uid).orderBy("createdAt", "desc").limit(25).get()
    ]);
    if (!profileSnapshot.exists) return send(res, 404, { error: "No encontramos el perfil de este cliente." });
    const profile = profileSnapshot.data();
    const points = lotsSnapshot.docs.reduce((sum, doc) => sum + Math.max(0, Number(doc.data().remaining || 0)), 0);
    const orders = ordersSnapshot.docs.map((doc) => {
      const data = doc.data();
      return { id: doc.id, folio: data.folio || "Pedido", status: data.status || "recibido", paymentStatus: data.payment?.status || "pendiente", total: data.total, subtotal: data.subtotal, createdAt: data.createdAt?.toDate?.().toISOString() || null };
    });
    return send(res, 200, { customer: { id: uid, name: profile.name || "Cliente", email: profile.email || "", phone: profile.phone || "", updatedAt: profile.updatedAt?.toDate?.().toISOString() || null }, points, orders });
  } catch (error) {
    console.error("admin_customer_detail_failed", error?.message || "unknown");
    return send(res, 503, { error: "No se pudo cargar el historial del cliente." });
  }
};

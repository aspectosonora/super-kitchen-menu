const { getDatabase, Timestamp } = require("../_lib/firebase.cjs");
const { FieldValue } = require("firebase-admin/firestore");
const { send, sameOrigin } = require("../_lib/http.cjs");
const { isAdmin } = require("../_lib/admin-session.cjs");

const validStatuses = new Set(["recibido", "confirmado", "preparando", "listo", "entregado", "cancelado"]);

module.exports = async function adminOrders(req, res) {
  if (!sameOrigin(req)) return send(res, 403, { error: "Solicitud no permitida." });
  if (!isAdmin(req)) return send(res, 401, { error: "Inicia sesión para continuar." });
  const db = getDatabase();
  if (req.method === "GET") {
    try {
      const snapshot = await db.collection("orders").orderBy("createdAt", "desc").limit(75).get();
      const orders = snapshot.docs.map((doc) => {
        const data = doc.data();
        return { id: doc.id, ...data, createdAt: data.createdAt?.toDate?.().toISOString() || null, updatedAt: data.updatedAt?.toDate?.().toISOString() || null };
      });
      return send(res, 200, { orders });
    } catch (error) {
      console.error("admin_orders_read_failed", error?.message || "unknown");
      return send(res, 503, { error: "No se pudieron cargar los pedidos." });
    }
  }
  if (req.method === "PATCH") {
    const id = String(req.query?.id || "");
    const status = req.body?.status == null ? null : String(req.body.status);
    const paymentStatus = req.body?.paymentStatus == null ? null : String(req.body.paymentStatus);
    if (!/^[A-Za-z0-9]{10,40}$/.test(id) || (status === null && paymentStatus === null) || (status !== null && !validStatuses.has(status)) || (paymentStatus !== null && !["pendiente", "pagado"].includes(paymentStatus))) return send(res, 400, { error: "Pedido o estado inválido." });
    try {
      const ref = db.collection("orders").doc(id);
      if (!(await ref.get()).exists) return send(res, 404, { error: "No encontramos ese pedido." });
      const changedAt = Timestamp.now();
      const updates = { updatedAt: changedAt };
      if (status !== null) {
        updates.status = status;
        updates.statusHistory = FieldValue.arrayUnion({ status, changedAt, actor: "admin" });
      }
      if (paymentStatus !== null) {
        updates["payment.status"] = paymentStatus;
        updates.paymentStatusHistory = FieldValue.arrayUnion({ status: paymentStatus, changedAt, actor: "admin" });
      }
      await ref.update(updates);
      return send(res, 200, { updated: true });
    } catch (error) {
      console.error("admin_order_update_failed", error?.message || "unknown");
      return send(res, 503, { error: "No se pudo actualizar el pedido." });
    }
  }
  return send(res, 405, { error: "Método no permitido." });
};

const { getDatabase, Timestamp } = require("../_lib/firebase.cjs");
const { FieldValue } = require("firebase-admin/firestore");
const { send, sameOrigin } = require("../_lib/http.cjs");
const { isAdmin } = require("../_lib/admin-session.cjs");

const validStatuses = new Set(["recibido", "confirmado", "preparando", "listo", "entregado", "cancelado"]);

module.exports = async function adminOrders(req, res) {
  if (!sameOrigin(req)) return send(res, 403, { error: "Solicitud no permitida." });
  if (!isAdmin(req)) return send(res, 401, { error: "Inicia sesión para continuar." });
  if (req.method === "GET") {
    try {
      const db = getDatabase();
      const limit = Math.min(75, Math.max(10, Number.parseInt(req.query?.limit, 10) || 50));
      const customerUid = String(req.query?.customerUid || "");
      if (customerUid && !/^[A-Za-z0-9:_-]{8,128}$/.test(customerUid)) return send(res, 400, { error: "Cliente inválido." });
      const collection = db.collection("orders");
      let query = customerUid
        ? collection.where("customerUid", "==", customerUid).orderBy("createdAt", "desc")
        : collection.orderBy("createdAt", "desc");
      if (req.query?.cursor) {
        const cursorId = String(req.query.cursor);
        if (!/^[A-Za-z0-9]{10,40}$/.test(cursorId)) return send(res, 400, { error: "Paginación inválida." });
        const cursorSnapshot = await collection.doc(cursorId).get();
        if (!cursorSnapshot.exists) return send(res, 400, { error: "No se encontró el punto de paginación." });
        query = query.startAfter(cursorSnapshot);
      }
      const snapshot = await query.limit(limit + 1).get();
      const hasMore = snapshot.docs.length > limit;
      const page = snapshot.docs.slice(0, limit);
      const orders = page.map((doc) => {
        const data = doc.data();
        return { id: doc.id, ...data, createdAt: data.createdAt?.toDate?.().toISOString() || null, updatedAt: data.updatedAt?.toDate?.().toISOString() || null };
      });
      return send(res, 200, { orders, hasMore, nextCursor: hasMore ? page.at(-1)?.id || null : null });
    } catch (error) {
      console.error("admin_orders_read_failed", error?.message || "unknown");
      return send(res, 503, { error: "No se pudieron cargar los pedidos." });
    }
  }
  if (req.method === "PATCH") {
    const db = getDatabase();
    const id = String(req.query?.id || "");
    const status = req.body?.status == null ? null : String(req.body.status);
    const paymentStatus = req.body?.paymentStatus == null ? null : String(req.body.paymentStatus);
    if (!/^[A-Za-z0-9]{10,40}$/.test(id) || (status === null && paymentStatus === null) || (status !== null && !validStatuses.has(status)) || (paymentStatus !== null && !["pendiente", "pagado"].includes(paymentStatus))) return send(res, 400, { error: "Pedido o estado inválido." });
    try {
      const ref = db.collection("orders").doc(id);
      const changedAt = Timestamp.now();
      await db.runTransaction(async (transaction) => {
        const orderSnapshot = await transaction.get(ref);
        if (!orderSnapshot.exists) throw new Error("ORDER_NOT_FOUND");
        const order = orderSnapshot.data();
        const nextStatus = status ?? order.status;
        const nextPayment = paymentStatus ?? order.payment?.status;
        const uid = order.customerUid;
        const awardRef = uid ? db.collection("customerPoints").doc(uid).collection("lots").doc(`${id}-earned`) : null;
        const refundRef = uid ? db.collection("customerPoints").doc(uid).collection("lots").doc(`${id}-refund`) : null;
        const awardSnapshot = awardRef ? await transaction.get(awardRef) : null;
        const refundSnapshot = refundRef ? await transaction.get(refundRef) : null;
        const expiration = new Date(changedAt.toMillis());
        expiration.setMonth(expiration.getMonth() + 6);
        const updates = { updatedAt: changedAt };
        if (status !== null) {
          updates.status = status;
          updates.statusHistory = FieldValue.arrayUnion({ status, changedAt, actor: "admin" });
        }
        if (paymentStatus !== null) {
          updates["payment.status"] = paymentStatus;
          updates.paymentStatusHistory = FieldValue.arrayUnion({ status: paymentStatus, changedAt, actor: "admin" });
        }
        if (uid && nextStatus === "entregado" && nextPayment === "pagado" && !order.pointsAwardedAt && !awardSnapshot.exists) {
          const earned = Math.floor(Math.max(0, Number(order.eligibleSubtotal ?? order.subtotal ?? 0)) / 10);
          if (earned > 0) {
            transaction.create(awardRef, { earned: true, orderId: id, points: earned, remaining: earned, createdAt: changedAt, expiresAt: Timestamp.fromDate(expiration) });
            updates.pointsAwarded = earned;
            updates.pointsAwardedAt = changedAt;
          }
        }
        if (uid && nextStatus === "cancelado" && order.pointsAwardedAt && awardSnapshot?.exists && !order.pointsReversedAt) {
          const award = awardSnapshot.data(), earned = Math.max(0, Number(order.pointsAwarded || award.points || 0));
          if (Number(award.remaining || 0) < earned) throw new Error("POINTS_ALREADY_USED");
          transaction.update(awardRef, { remaining: 0, reversedAt: changedAt });
          updates.pointsReversedAt = changedAt;
        }
        const redeemed = Math.max(0, Number(order.points?.redeemed || 0));
        if (uid && nextStatus === "cancelado" && redeemed > 0 && !order.pointsRefundedAt && !refundSnapshot.exists) {
          transaction.create(refundRef, { refund: true, orderId: id, points: redeemed, remaining: redeemed, createdAt: changedAt, expiresAt: Timestamp.fromDate(expiration) });
          updates.pointsRefundedAt = changedAt;
        }
        transaction.update(ref, updates);
      });
      return send(res, 200, { updated: true });
    } catch (error) {
      if (error?.message === "ORDER_NOT_FOUND") return send(res, 404, { error: "No encontramos ese pedido." });
      if (error?.message === "POINTS_ALREADY_USED") return send(res, 409, { error: "No se puede cancelar: el cliente ya canjeó puntos generados por este pedido." });
      console.error("admin_order_update_failed", error?.message || "unknown");
      return send(res, 503, { error: "No se pudo actualizar el pedido." });
    }
  }
  return send(res, 405, { error: "Método no permitido." });
};

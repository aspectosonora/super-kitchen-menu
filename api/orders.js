const { getDatabase, Timestamp } = require("./_lib/firebase.cjs");
const { send, sameOrigin, enforceRateLimit, boundedString } = require("./_lib/http.cjs");
const { priceOrderItem } = require("./_lib/menu.cjs");
const { quoteDelivery } = require("./_lib/shipping.cjs");

module.exports = async function orders(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Método no permitido." });
  if (!sameOrigin(req)) return send(res, 403, { error: "Solicitud no permitida." });
  const name = boundedString(req.body?.name, 100, true);
  const phone = boundedString(req.body?.phone, 30, true);
  const delivery = req.body?.delivery;
  const payment = req.body?.payment;
  const address = boundedString(req.body?.address, 180);
  const neighborhood = boundedString(req.body?.neighborhood, 100);
  const reference = boundedString(req.body?.reference, 180);
  const notes = boundedString(req.body?.notes, 500);
  const cash = boundedString(req.body?.cash, 30);
  const requestId = String(req.body?.requestId || "");
  if (!name || !phone || !/^[+()\d\s.-]{10,30}$/.test(phone) || phone.replace(/\D/g, "").length < 10 || !/^(?:[a-f0-9]{32}|[a-f0-9-]{36})$/i.test(requestId) || !["Recoger", "Domicilio"].includes(delivery) || !["Efectivo", "Transferencia"].includes(payment) || address === null || neighborhood === null || reference === null || notes === null || cash === null) {
    return send(res, 400, { error: "Revisa los datos de entrega e inténtalo de nuevo." });
  }
  if (delivery === "Domicilio" && (!address || !neighborhood)) return send(res, 400, { error: "Falta la dirección o colonia de entrega." });
  if (payment === "Efectivo" && cash && !/^\d{1,6}(?:\.\d{1,2})?$/.test(cash)) return send(res, 400, { error: "Escribe un monto válido para el cambio." });
  if (!Array.isArray(req.body?.items) || req.body.items.length < 1 || req.body.items.length > 40) return send(res, 400, { error: "El pedido no contiene productos válidos." });
  const items = req.body.items.map(priceOrderItem);
  if (items.some((item) => !item)) return send(res, 400, { error: "Uno de los productos u opciones ya no es válido. Actualiza el menú." });
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  if (!Number.isSafeInteger(subtotal) || subtotal < 1) return send(res, 400, { error: "No se pudo calcular el pedido." });
  let shipping = 0;
  let deliveryDistanceKm = null;
  let deliveryZone = null;
  let deliveryFeeStatus = "confirmado";

  try {
    const db = getDatabase();
    if (!await enforceRateLimit(db, req, "order", 8, 15 * 60 * 1000)) return send(res, 429, { error: "Espera unos minutos antes de volver a enviar un pedido." });
    if (delivery === "Domicilio") {
      try {
        const quote = await quoteDelivery(address, neighborhood);
        if (quote.fee === null) {
          shipping = null;
          deliveryFeeStatus = "por_confirmar";
        } else shipping = quote.fee;
        deliveryDistanceKm = quote.distanceKm;
        deliveryZone = quote.specialZone || null;
      } catch (error) {
        console.error("delivery_quote_failed", error?.message || "unknown");
        shipping = null;
        deliveryFeeStatus = "por_confirmar";
      }
    }
    const total = shipping === null ? null : subtotal + shipping;
    const ref = db.collection("orders").doc();
    const requestRef = db.collection("_order_requests").doc(requestId);
    const createdAt = Timestamp.now();
    const folio = `SK-${createdAt.toDate().toISOString().slice(0, 10).replaceAll("-", "")}-${ref.id.slice(0, 6).toUpperCase()}`;
    const order = {
      folio,
      customer: { name, phone },
      delivery: { type: delivery, address: delivery === "Domicilio" ? address : "", neighborhood: delivery === "Domicilio" ? neighborhood : "", reference: delivery === "Domicilio" ? reference : "", pickupAt: delivery === "Recoger" ? "Nainari 210, Cd. Obregón" : "", feeStatus: delivery === "Domicilio" ? deliveryFeeStatus : "confirmado" },
      payment: { method: payment, status: "pendiente", cashChange: payment === "Efectivo" ? cash : "" },
      notes,
      items,
      subtotal,
      shipping,
      deliveryDistanceKm,
      deliveryZone,
      total,
      status: "recibido",
      statusHistory: [{ status: "recibido", changedAt: createdAt, actor: "cliente" }],
      createdAt,
      updatedAt: createdAt
    };
    const savedOrder = await db.runTransaction(async (transaction) => {
      const requestSnapshot = await transaction.get(requestRef);
      if (requestSnapshot.exists) {
        const existingRef = db.collection("orders").doc(requestSnapshot.data().orderId);
        const existingSnapshot = await transaction.get(existingRef);
        if (!existingSnapshot.exists) throw new Error("Idempotency record has no order.");
        return { id: existingRef.id, ...existingSnapshot.data() };
      }
      transaction.create(ref, order);
      transaction.create(requestRef, { orderId: ref.id, createdAt, expiresAt: new Date(createdAt.toMillis() + 30 * 24 * 60 * 60 * 1000) });
      return { id: ref.id, ...order };
    });
    const responseOrder = {
      id: savedOrder.id, folio: savedOrder.folio, subtotal: savedOrder.subtotal, total: savedOrder.total, shipping: savedOrder.shipping, deliveryDistanceKm: savedOrder.deliveryDistanceKm, deliveryZone: savedOrder.deliveryZone,
      items: savedOrder.items, customer: savedOrder.customer, delivery: savedOrder.delivery, payment: savedOrder.payment, notes: savedOrder.notes
    };
    return send(res, 201, responseOrder);
  } catch (error) {
    console.error("order_save_failed", error?.message || "unknown");
    return send(res, 503, { error: "No se pudo guardar el pedido. Inténtalo de nuevo o contáctanos por WhatsApp." });
  }
};

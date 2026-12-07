const { send, sameOrigin, boundedString, enforceRateLimit } = require("./_lib/http.cjs");
const { getDatabase } = require("./_lib/firebase.cjs");
const { quoteDelivery } = require("./_lib/shipping.cjs");

module.exports = async function deliveryQuote(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Método no permitido." });
  if (!sameOrigin(req)) return send(res, 403, { error: "Solicitud no permitida." });
  const address = boundedString(req.body?.address, 180, true);
  const neighborhood = boundedString(req.body?.neighborhood, 100, true);
  if (!address || !neighborhood) return send(res, 400, { error: "Escribe dirección y colonia para calcular el envío." });
  try {
    const db = getDatabase();
    if (!await enforceRateLimit(db, req, "delivery-quote", 8, 60_000)) return send(res, 429, { error: "Espera un minuto antes de volver a calcular el envío." });
    const quote = await quoteDelivery(address, neighborhood);
    if (quote.fee === null) return send(res, 200, { ...quote, feeStatus: "por_confirmar" });
    quote.feeStatus = "confirmado";
    return send(res, 200, quote);
  } catch (error) {
    console.error("delivery_quote_failed", error?.message || "unknown");
    return send(res, 503, { error: "No se pudo calcular la ruta. Inténtalo más tarde o confirma por WhatsApp." });
  }
};

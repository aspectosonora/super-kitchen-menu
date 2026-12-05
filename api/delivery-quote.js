const { send, sameOrigin, boundedString } = require("./_lib/http.cjs");
const { quoteDelivery } = require("./_lib/shipping.cjs");

const buckets = new Map();

module.exports = async function deliveryQuote(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Método no permitido." });
  if (!sameOrigin(req)) return send(res, 403, { error: "Solicitud no permitida." });
  const address = boundedString(req.body?.address, 180, true);
  const neighborhood = boundedString(req.body?.neighborhood, 100, true);
  if (!address || !neighborhood) return send(res, 400, { error: "Escribe dirección y colonia para calcular el envío." });
  const ip = String(req.headers["x-real-ip"] || req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const now = Date.now();
  const bucket = buckets.get(ip);
  if (bucket && now - bucket.startedAt < 60_000 && bucket.count >= 8) return send(res, 429, { error: "Espera un minuto antes de volver a calcular el envío." });
  buckets.set(ip, bucket && now - bucket.startedAt < 60_000 ? { startedAt: bucket.startedAt, count: bucket.count + 1 } : { startedAt: now, count: 1 });
  if (buckets.size > 5000) for (const [key, value] of buckets) if (now - value.startedAt > 60_000) buckets.delete(key);
  try {
    const quote = await quoteDelivery(address, neighborhood);
    if (quote.fee === null) return send(res, 422, { error: "Esta dirección rebasa el rango de entrega publicado; confirma el costo por WhatsApp.", distanceKm: quote.distanceKm });
    return send(res, 200, quote);
  } catch (error) {
    console.error("delivery_quote_failed", error?.message || "unknown");
    return send(res, 503, { error: "No se pudo calcular la ruta. Inténtalo más tarde o confirma por WhatsApp." });
  }
};

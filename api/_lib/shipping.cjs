const { createHmac, randomBytes } = require("node:crypto");

function normalize(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

const routeApi = "https://super-kitchen-delivery.julioislasp.workers.dev/quote";

async function quoteDelivery(address, neighborhood) {
  const destination = `${address}, ${neighborhood}, Ciudad Obregón, Sonora, México`;
  const normalized = normalize(`${address} ${neighborhood}`);
  const specialZone = ["constellation", "villa bonita", "cocorit", "esperanza"].find((zone) => normalized.includes(zone)) || "";
  if (specialZone) return { fee: 70, distanceKm: null, specialZone, destination };
  const secret = process.env.SK_WORKER_HMAC_SECRET;
  if (!secret) throw new Error("delivery_route_unavailable");
  const body = JSON.stringify({ destination });
  const timestamp = String(Math.floor(Date.now() / 1000));
  const nonce = randomBytes(24).toString("base64url");
  const signature = createHmac("sha256", secret).update(`${timestamp}\n${nonce}\n${body}`).digest("hex");
  const response = await fetch(routeApi, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-SK-Timestamp": timestamp,
      "X-SK-Nonce": nonce,
      "X-SK-Signature": signature
    },
    signal: AbortSignal.timeout(12_000),
    body
  });
  const result = await response.json().catch(() => ({}));
  const distanceMeters = Number(result.distanceMeters);
  if (!response.ok || result.ok !== true || !Number.isFinite(distanceMeters) || distanceMeters <= 0) throw new Error("delivery_route_unavailable");
  const distanceKm = Math.ceil(distanceMeters / 100) / 10;
  let fee = null;
  if (distanceKm < 4) fee = 35;
  else if (distanceKm < 5) fee = 40;
  else if (distanceKm < 6) fee = 45;
  else if (distanceKm < 7) fee = 50;
  else if (distanceKm < 8) fee = 55;
  else if (distanceKm < 9) fee = 60;
  else if (distanceKm < 10) fee = 65;
  return { fee, distanceKm, specialZone: null, destination };
}

module.exports = { quoteDelivery };

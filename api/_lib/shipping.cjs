const pickup = "Nainari 210, Ciudad Obregón, Sonora, México";

function normalize(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

async function quoteDelivery(address, neighborhood) {
  const destination = `${address}, ${neighborhood}, Ciudad Obregón, Sonora, México`;
  const normalized = normalize(`${address} ${neighborhood}`);
  const specialZone = ["constellation", "villa bonita", "cocorit", "esperanza"].find((zone) => normalized.includes(zone)) || "";
  if (specialZone) return { fee: 70, distanceKm: null, specialZone, destination };
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) throw new Error("delivery_quote_unavailable");
  const response = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": apiKey, "X-Goog-FieldMask": "routes.distanceMeters" },
    body: JSON.stringify({ origin: { address: pickup }, destination: { address: destination }, travelMode: "DRIVE", routingPreference: "TRAFFIC_UNAWARE", computeAlternativeRoutes: false, languageCode: "es-MX", regionCode: "MX" })
  });
  const result = await response.json().catch(() => ({}));
  const distanceMeters = Number(result.routes?.[0]?.distanceMeters);
  if (!response.ok || !Number.isFinite(distanceMeters) || distanceMeters <= 0) throw new Error("delivery_route_unavailable");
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

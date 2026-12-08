function normalize(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

async function quoteDelivery(address, neighborhood) {
  const destination = `${address}, ${neighborhood}, Ciudad Obregón, Sonora, México`;
  const normalized = normalize(`${address} ${neighborhood}`);
  const specialZone = ["constellation", "villa bonita", "cocorit", "esperanza"].find((zone) => normalized.includes(zone)) || "";
  if (specialZone) return { fee: 70, distanceKm: null, specialZone, destination };
  return { fee: null, distanceKm: null, specialZone: null, destination };
}

module.exports = { quoteDelivery };

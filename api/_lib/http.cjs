const crypto = require("node:crypto");

function send(res, status, body) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.end(JSON.stringify(body));
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

function clientKey(req, scope) {
  const ip = String(req.headers["x-real-ip"] || req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  return `${scope}-${crypto.createHash("sha256").update(ip).digest("hex").slice(0, 40)}`;
}

async function enforceRateLimit(db, req, scope, limit, windowMs) {
  const ref = db.collection("_rate_limits").doc(clientKey(req, scope));
  const now = Date.now();
  return db.runTransaction(async (tx) => {
    const snapshot = await tx.get(ref);
    const data = snapshot.exists ? snapshot.data() : {};
    const startedAt = Number(data.startedAt || 0);
    const count = now - startedAt < windowMs ? Number(data.count || 0) : 0;
    if (count >= limit) return false;
    tx.set(ref, { startedAt: count ? startedAt : now, count: count + 1, expiresAt: new Date(now + windowMs * 2) });
    return true;
  });
}

function boundedString(value, max, required = false) {
  if (typeof value !== "string") return required ? null : "";
  const clean = value.trim();
  return clean.length <= max && (!required || clean.length > 0) ? clean : null;
}

module.exports = { send, sameOrigin, enforceRateLimit, boundedString };

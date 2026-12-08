const fixedOrigin = "Nainari 210, Ciudad Obregón, Sonora, México";

export default {
  async fetch(request, env) {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/quote") {
      return json({ ok: false, message: "Endpoint no encontrado" }, 404);
    }
    if (!env.SK_WORKER_HMAC_SECRET || !env.SK_AUTH_DB) {
      return json({ ok: false, message: "Cotizador no disponible" }, 503);
    }

    const timestamp = request.headers.get("X-SK-Timestamp") || "";
    const nonce = request.headers.get("X-SK-Nonce") || "";
    const signature = request.headers.get("X-SK-Signature") || "";
    const seconds = Number(timestamp);
    if (!/^\d{10}$/.test(timestamp) || !Number.isFinite(seconds) ||
        Math.abs(Date.now() / 1000 - seconds) > 300 ||
        !/^[A-Za-z0-9_-]{20,80}$/.test(nonce) || !/^[a-f0-9]{64}$/i.test(signature)) {
      return json({ ok: false, message: "Solicitud no autorizada" }, 401);
    }

    const rawBody = await readLimitedBody(request, 2048);
    if (rawBody === null) return json({ ok: false, message: "Solicitud demasiado grande" }, 413);
    const payload = `${timestamp}\n${nonce}\n${rawBody}`;
    const key = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(env.SK_WORKER_HMAC_SECRET),
      { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
    );
    const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)));
    const expected = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
    let diff = expected.length ^ signature.length;
    const provided = signature.toLowerCase();
    for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ (provided.charCodeAt(i) || 0);
    if (diff !== 0) return json({ ok: false, message: "Solicitud no autorizada" }, 401);

    try {
      const now = Math.floor(Date.now() / 1000);
      const results = await env.SK_AUTH_DB.batch([
        env.SK_AUTH_DB.prepare("DELETE FROM sk_delivery_nonces WHERE expires_at <= ?").bind(now),
        env.SK_AUTH_DB.prepare("INSERT INTO sk_delivery_nonces (nonce, expires_at) VALUES (?, ?) ON CONFLICT(nonce) DO NOTHING").bind(nonce, now + 600)
      ]);
      if (Number(results?.[1]?.meta?.changes) !== 1) {
        return json({ ok: false, message: "Solicitud repetida" }, 409);
      }
    } catch {
      return json({ ok: false, message: "Cotizador no disponible" }, 503);
    }

    let body;
    try { body = JSON.parse(rawBody); }
    catch { return json({ ok: false, message: "JSON inválido" }, 400); }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ ok: false, message: "Solicitud inválida" }, 400);
    }
    const destination = String(body.destination || "").replace(/\s+/g, " ").trim();
    if (!destination || destination.length > 350) {
      return json({ ok: false, message: "Falta dirección destino" }, 400);
    }

    try {
      const upstream = await env.TCS_QUOTE.fetch("https://tarifas-cajeme.internal/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin: fixedOrigin, destination })
      });
      const quote = await upstream.json().catch(() => ({}));
      const distanceMeters = Number(quote.distanceMeters);
      if (!upstream.ok || quote.ok !== true || !Number.isFinite(distanceMeters) || distanceMeters <= 0) {
        return json({ ok: false, message: "No se pudo calcular la ruta" }, 502);
      }
      return json({ ok: true, distanceMeters });
    } catch {
      return json({ ok: false, message: "No se pudo calcular la ruta" }, 502);
    }
  }
};

async function readLimitedBody(request, maxBytes) {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    all.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(all);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

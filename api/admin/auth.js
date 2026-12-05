const { getDatabase } = require("../_lib/firebase.cjs");
const { send, sameOrigin, enforceRateLimit, boundedString } = require("../_lib/http.cjs");
const { isAdmin, setSessionCookie, clearSessionCookie, verifyPassword, normalizePhone } = require("../_lib/admin-session.cjs");

module.exports = async function adminAuth(req, res) {
  if (!sameOrigin(req)) return send(res, 403, { error: "Solicitud no permitida." });
  if (req.method === "GET") return isAdmin(req) ? send(res, 200, { authenticated: true }) : send(res, 401, { authenticated: false });
  if (req.method === "DELETE") {
    clearSessionCookie(res);
    return send(res, 200, { authenticated: false });
  }
  if (req.method !== "POST") return send(res, 405, { error: "Método no permitido." });
  const phone = boundedString(req.body?.phone, 30, true);
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!phone || !password || password.length > 200 || normalizePhone(phone).replace(/\D/g, "").length < 10) return send(res, 400, { error: "Escribe el número de WhatsApp y la contraseña." });

  try {
    const db = getDatabase();
    if (!await enforceRateLimit(db, req, "admin-login", 5, 15 * 60 * 1000)) return send(res, 429, { error: "Demasiados intentos. Espera 15 minutos." });
    const configuredPhone = process.env.ADMIN_PHONE_E164;
    const phoneMatches = configuredPhone && normalizePhone(phone) === normalizePhone(configuredPhone);
    const passwordMatches = verifyPassword(password);
    if (!phoneMatches || !passwordMatches) return send(res, 401, { error: "Número o contraseña incorrectos." });
    setSessionCookie(res);
    return send(res, 200, { authenticated: true });
  } catch (error) {
    console.error("admin_login_unavailable", error?.message || "unknown");
    return send(res, 503, { error: "El acceso administrativo aún no está configurado." });
  }
};

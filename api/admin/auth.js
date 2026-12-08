const { getDatabase } = require("../_lib/firebase.cjs");
const { send, sameOrigin, enforceRateLimit, boundedString } = require("../_lib/http.cjs");
const { isAdmin, setSessionCookie, clearSessionCookie, verifyPassword } = require("../_lib/admin-session.cjs");

module.exports = async function adminAuth(req, res) {
  if (!sameOrigin(req)) return send(res, 403, { error: "Solicitud no permitida." });
  if (req.method === "GET") return isAdmin(req) ? send(res, 200, { authenticated: true }) : send(res, 401, { authenticated: false });
  if (req.method === "DELETE") {
    clearSessionCookie(res);
    return send(res, 200, { authenticated: false });
  }
  if (req.method !== "POST") return send(res, 405, { error: "Método no permitido." });
  const email = boundedString(req.body?.email, 254, true)?.toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length > 200) return send(res, 400, { error: "Escribe el correo administrativo y la contraseña." });

  try {
    const db = getDatabase();
    if (!await enforceRateLimit(db, req, "admin-login", 5, 15 * 60 * 1000)) return send(res, 429, { error: "Demasiados intentos. Espera 15 minutos." });
    const configuredEmail = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const emailMatches = configuredEmail && email === configuredEmail;
    const passwordMatches = verifyPassword(password);
    if (!emailMatches || !passwordMatches) return send(res, 401, { error: "Correo o contraseña incorrectos." });
    setSessionCookie(res);
    return send(res, 200, { authenticated: true });
  } catch (error) {
    console.error("admin_login_unavailable", error?.message || "unknown");
    return send(res, 503, { error: "El acceso administrativo aún no está configurado." });
  }
};

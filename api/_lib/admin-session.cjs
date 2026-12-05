const crypto = require("node:crypto");

const COOKIE = "sk_admin_session";
const SESSION_SECONDS = 60 * 60 * 8;

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET || "";
  if (value.length < 32) throw new Error("ADMIN_SESSION_SECRET requiere al menos 32 caracteres aleatorios.");
  return value;
}

function sign(payload) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto.createHmac("sha256", secret()).update(encoded).digest("base64url");
  return `${encoded}.${signature}`;
}

function verify(token) {
  if (!token || typeof token !== "string") return false;
  const [encoded, supplied] = token.split(".");
  if (!encoded || !supplied) return false;
  const expected = crypto.createHmac("sha256", secret()).update(encoded).digest();
  let actual;
  try { actual = Buffer.from(supplied, "base64url"); } catch { return false; }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return false;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    return payload.sub === "super-kitchen-admin" && payload.exp > Math.floor(Date.now() / 1000);
  } catch { return false; }
}

function cookieValue(req) {
  const cookie = String(req.headers.cookie || "").split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE}=`));
  if (!cookie) return "";
  try { return decodeURIComponent(cookie.slice(COOKIE.length + 1)); } catch { return ""; }
}

function setSessionCookie(res) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const value = sign({ sub: "super-kitchen-admin", exp: expires });
  const secure = process.env.VERCEL ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${COOKIE}=${encodeURIComponent(value)}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=${SESSION_SECONDS}${secure}`);
}

function clearSessionCookie(res) {
  const secure = process.env.VERCEL ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=0${secure}`);
}

function isAdmin(req) {
  try { return verify(cookieValue(req)); } catch { return false; }
}

function verifyPassword(input) {
  const configured = process.env.ADMIN_PASSWORD_SCRYPT || "";
  const [salt, expectedHex, extra] = configured.split(":");
  if (!salt || !expectedHex || extra || !/^[0-9a-f]{32,128}$/i.test(salt) || !/^[0-9a-f]{128}$/i.test(expectedHex)) return false;
  const actual = crypto.scryptSync(input, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  return crypto.timingSafeEqual(actual, expected);
}

function normalizePhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 10) digits = `52${digits}`;
  return `+${digits}`;
}

module.exports = { isAdmin, setSessionCookie, clearSessionCookie, verifyPassword, normalizePhone };

const { getDatabase, getCustomer, Timestamp } = require("../_lib/firebase.cjs");
const { send, sameOrigin, boundedString } = require("../_lib/http.cjs");

module.exports = async function customerProfile(req, res) {
  if (!sameOrigin(req)) return send(res, 403, { error: "Solicitud no permitida." });
  let user;
  try { user = await getCustomer(req, true); }
  catch (error) { return send(res, 401, { error: error.message === "AUTH_REQUIRED" ? "Inicia sesión para continuar." : "La sesión venció. Vuelve a ingresar." }); }
  const db = getDatabase(), ref = db.collection("customers").doc(user.uid);
  try {
    if (req.method === "GET") {
      const snapshot = await ref.get(), data = snapshot.exists ? snapshot.data() : {};
      return send(res, 200, { profile: { name: data.name || user.name || "", email: user.email || "", phone: data.phone || "" } });
    }
    if (req.method !== "POST") return send(res, 405, { error: "Método no permitido." });
    const name = boundedString(req.body?.name, 100, true), phone = boundedString(req.body?.phone, 30);
    if (!name || phone === null || (phone && (!/^[+()\d\s.-]{10,30}$/.test(phone) || phone.replace(/\D/g, "").length < 10))) return send(res, 400, { error: "Revisa tu nombre y teléfono." });
    const current = await ref.get();
    await ref.set({ name, phone, email: user.email || "", updatedAt: Timestamp.now(), createdAt: current.data()?.createdAt || Timestamp.now() }, { merge: true });
    return send(res, 200, { saved: true });
  } catch (error) {
    console.error("customer_profile_failed", error?.message || "unknown");
    return send(res, 503, { error: "No se pudo cargar tu cuenta." });
  }
};

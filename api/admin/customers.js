const { getDatabase } = require("../_lib/firebase.cjs");
const { send, sameOrigin } = require("../_lib/http.cjs");
const { isAdmin } = require("../_lib/admin-session.cjs");

module.exports = async function adminCustomers(req, res) {
  if (req.method !== "GET") return send(res, 405, { error: "Método no permitido." });
  if (!sameOrigin(req)) return send(res, 403, { error: "Solicitud no permitida." });
  if (!isAdmin(req)) return send(res, 401, { error: "Inicia sesión para continuar." });
  try {
    const db = getDatabase(), collection = db.collection("customers");
    let query = collection.orderBy("name", "asc");
    if (req.query?.cursor) {
      const cursorId = String(req.query.cursor);
      if (!/^[A-Za-z0-9:_-]{8,128}$/.test(cursorId)) return send(res, 400, { error: "Paginación inválida." });
      const cursorSnapshot = await collection.doc(cursorId).get();
      if (!cursorSnapshot.exists) return send(res, 400, { error: "No se encontró el punto de paginación." });
      query = query.startAfter(cursorSnapshot);
    }
    const snapshot = await query.limit(26).get(), hasMore = snapshot.docs.length > 25;
    const page = snapshot.docs.slice(0, 25);
    const customers = page.map((doc) => {
      const data = doc.data();
      return { id: doc.id, name: data.name || "Cliente", email: data.email || "", phone: data.phone || "", updatedAt: data.updatedAt?.toDate?.().toISOString() || null };
    });
    return send(res, 200, { customers, hasMore, nextCursor: hasMore ? page.at(-1)?.id || null : null });
  } catch (error) {
    console.error("admin_customers_read_failed", error?.message || "unknown");
    return send(res, 503, { error: "No se pudieron cargar los perfiles de cliente." });
  }
};

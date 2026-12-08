const { getDatabase, Timestamp } = require("../_lib/firebase.cjs");
const { send, sameOrigin } = require("../_lib/http.cjs");
const { isAdmin } = require("../_lib/admin-session.cjs");

const ACTIVE_STATUSES = ["recibido", "confirmado", "preparando", "listo"];

function hermosilloDayStart(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Hermosillo", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day), 7));
}

module.exports = async function adminDashboard(req, res) {
  if (req.method !== "GET") return send(res, 405, { error: "Método no permitido." });
  if (!sameOrigin(req)) return send(res, 403, { error: "Solicitud no permitida." });
  if (!isAdmin(req)) return send(res, 401, { error: "Inicia sesión para continuar." });
  try {
    const db = getDatabase(), orders = db.collection("orders");
    const [today, ...activeCounts] = await Promise.all([
      orders.where("createdAt", ">=", Timestamp.fromDate(hermosilloDayStart())).get(),
      ...ACTIVE_STATUSES.map((status) => orders.where("status", "==", status).count().get())
    ]);
    const todayOrders = today.docs.map((doc) => doc.data());
    const deliveredPaid = todayOrders.filter((order) => order.status === "entregado" && order.payment?.status === "pagado");
    return send(res, 200, {
      date: new Intl.DateTimeFormat("es-MX", { dateStyle: "full", timeZone: "America/Hermosillo" }).format(new Date()),
      todayOrders: todayOrders.length,
      waiting: activeCounts[0].data().count,
      active: activeCounts.reduce((sum, result) => sum + result.data().count, 0),
      ready: activeCounts[3].data().count,
      paidToday: deliveredPaid.reduce((sum, order) => sum + Number(order.total || 0), 0),
      shippingPending: todayOrders.filter((order) => order.delivery?.type === "Domicilio" && order.shipping == null).length
    });
  } catch (error) {
    console.error("admin_dashboard_failed", error?.message || "unknown");
    return send(res, 503, { error: "No se pudo cargar el resumen operativo." });
  }
};

(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const login = $("#admin-login"), dashboard = $("#admin-dashboard");
  const loginForm = $("#admin-login-form"), loginMessage = $("#admin-login-message");
  const listMessage = $("#admin-list-message"), orderList = $("#admin-orders");
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const money = (value) => `$${Number(value || 0).toLocaleString("es-MX")}`;
  const dateText = (value) => value ? new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "Fecha no disponible";
  const statuses = ["recibido", "confirmado", "preparando", "listo", "entregado", "cancelado"];

  async function request(url, options = {}) {
    const response = await fetch(url, { credentials: "same-origin", headers: { "Content-Type": "application/json", ...(options.headers || {}) }, ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "No se pudo completar la solicitud.");
    return data;
  }

  function orderMarkup(order) {
    const items = (order.items || []).map((item) => `<li><span>${item.quantity} × ${escapeHtml(item.name)}<small>${escapeHtml([(item.options || []).join(" · "),(item.addOns || []).map((addon)=>`${addon.quantity} × ${addon.name}`).join(" · "),item.notes ? `Nota: ${item.notes}` : ""].filter(Boolean).join(" · "))}</small></span><strong>${money(item.lineTotal)}</strong></li>`).join("");
    const delivery = order.delivery || {}, customer = order.customer || {}, payment = order.payment || {};
    const address = delivery.type === "Domicilio" ? `${delivery.address || ""}, ${delivery.neighborhood || ""}${delivery.reference ? ` · ${delivery.reference}` : ""}` : delivery.pickupAt || "Recoger en sucursal";
    const shippingPending=delivery.type==="Domicilio"&&(delivery.feeStatus==="por_confirmar"||order.shipping==null);
    const pointsDiscount = Number(order.points?.discount || 0);
    const pointsEarned = Number(order.pointsAwarded || 0);
    return `<article class="admin-order" data-order-id="${escapeHtml(order.id)}"><div class="admin-order__top"><div><h2>${escapeHtml(order.folio || "Pedido")}</h2><time>${escapeHtml(dateText(order.createdAt))}</time></div><strong>${escapeHtml(String(order.status || "recibido").toUpperCase())}</strong></div><span class="admin-order__contact">${escapeHtml(customer.name)} · <a href="tel:${escapeHtml(customer.phone)}">${escapeHtml(customer.phone)}</a></span><span class="admin-order__delivery">${escapeHtml(delivery.type || "Entrega")} · ${escapeHtml(address)}${shippingPending?" · ENVÍO POR CONFIRMAR":` · ${escapeHtml(payment.method || "Pago por confirmar")}`}${order.deliveryDistanceKm ? ` · Ruta ${order.deliveryDistanceKm.toFixed(1)} km` : ""}${payment.cashChange ? ` · Paga con ${escapeHtml(payment.cashChange)}` : ""}</span><ul class="admin-order__items">${items}</ul>${order.notes ? `<span class="admin-order__notes">Notas: ${escapeHtml(order.notes)}</span>` : ""}<div class="admin-order__total"><span>Subtotal productos</span><strong>${money(order.subtotal)}</strong></div>${pointsDiscount ? `<div class="admin-order__total"><span>Descuento por ${Number(order.points.redeemed || 0)} puntos</span><strong>−${money(pointsDiscount)}</strong></div>` : ""}${pointsEarned ? `<div class="admin-order__total"><span>Puntos acreditados</span><strong>${pointsEarned}</strong></div>` : ""}<div class="admin-order__total"><span>Envío${order.deliveryDistanceKm ? ` · ${order.deliveryDistanceKm.toFixed(1)} km` : ""}</span><strong>${shippingPending?"Por confirmar":money(order.shipping)}</strong></div><div class="admin-order__total"><span>${shippingPending?"Subtotal + envío pendiente":"Total"}</span><strong>${shippingPending?"Pendiente":money(order.total ?? order.subtotal)}</strong></div><label class="admin-order__payment-label" for="payment-${escapeHtml(order.id)}">Estado del pago · ${escapeHtml(payment.method || "")}</label><select class="admin-order__status" id="payment-${escapeHtml(order.id)}" data-payment-status><option value="pendiente" ${payment.status !== "pagado" ? "selected" : ""}>Pendiente</option><option value="pagado" ${payment.status === "pagado" ? "selected" : ""}>Pagado</option></select><label class="sr-only" for="status-${escapeHtml(order.id)}">Estado del pedido</label><select class="admin-order__status" id="status-${escapeHtml(order.id)}" data-status>${statuses.map((status) => `<option value="${status}" ${status === order.status ? "selected" : ""}>${status[0].toUpperCase()}${status.slice(1)}</option>`).join("")}</select><button class="admin-order__print" type="button" data-print>IMPRIMIR COMANDA</button></article>`;
  }

  async function loadOrders() {
    listMessage.textContent = "Cargando pedidos…";
    try {
      const { orders } = await request("/api/admin/orders");
      orderList.innerHTML = orders.length ? orders.map(orderMarkup).join("") : '<p class="admin-empty">Todavía no hay pedidos.</p>';
      listMessage.textContent = "";
      orderList.querySelectorAll("[data-status]").forEach((select) => select.addEventListener("change", async () => {
        const previous = select.dataset.previous || [...select.options].find((option) => option.defaultSelected)?.value || "recibido";select.disabled = true;
        try { await request(`/api/admin/orders?id=${encodeURIComponent(select.closest("[data-order-id]").dataset.orderId)}`, { method: "PATCH", body: JSON.stringify({ status: select.value }) });select.dataset.previous=select.value; }
        catch (error) { select.value=previous;listMessage.textContent = error.message; }
        finally { select.disabled = false; }
      }));
      orderList.querySelectorAll("[data-status]").forEach((select)=>select.dataset.previous=select.value);
      orderList.querySelectorAll("[data-payment-status]").forEach((select) => select.addEventListener("change", async () => {
        const previous = select.value === "pagado" ? "pendiente" : "pagado";
        select.disabled = true;
        try { await request(`/api/admin/orders?id=${encodeURIComponent(select.closest("[data-order-id]").dataset.orderId)}`, { method: "PATCH", body: JSON.stringify({ paymentStatus: select.value }) }); }
        catch (error) { select.value = previous; listMessage.textContent = error.message; }
        finally { select.disabled = false; }
      }));
      orderList.querySelectorAll("[data-print]").forEach((button) => button.addEventListener("click", () => {
        const card = button.closest("[data-order-id]");
        orderList.querySelectorAll(".print-target").forEach((item) => item.classList.remove("print-target"));
        card.classList.add("print-target");
        window.print();
        window.setTimeout(() => card.classList.remove("print-target"), 500);
      }));
    } catch (error) {
      listMessage.textContent = error.message;
      if (/sesión|inicia sesión/i.test(error.message)) showLogin();
    }
  }

  function showDashboard() { login.hidden = true; dashboard.hidden = false; loadOrders(); }
  function showLogin() { dashboard.hidden = true; login.hidden = false; }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = loginForm.querySelector("button");
    button.disabled = true; loginMessage.textContent = "Validando acceso…";
    try {
      await request("/api/admin/auth", { method: "POST", body: JSON.stringify({ email: $("#admin-email").value.trim(), password: $("#admin-password").value }) });
      $("#admin-password").value = "";
      loginMessage.textContent = "";
      showDashboard();
    } catch (error) { loginMessage.textContent = error.message; }
    finally { button.disabled = false; }
  });

  $("#admin-logout").addEventListener("click", async () => {
    await request("/api/admin/auth", { method: "DELETE" }).catch(() => {});
    showLogin();
  });
  $("#admin-refresh").addEventListener("click", loadOrders);

  request("/api/admin/auth").then(() => showDashboard()).catch(() => showLogin());
})();

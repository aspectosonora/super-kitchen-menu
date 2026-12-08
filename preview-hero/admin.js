(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const login = $("#admin-login"), dashboard = $("#admin-dashboard");
  const loginForm = $("#admin-login-form"), loginMessage = $("#admin-login-message");
  const listMessage = $("#admin-list-message"), orderList = $("#admin-orders");
  const state = { view: "home", orders: [], cursor: null, hasMore: false, customers: [], customerCursor: null, customerHasMore: false, customerOrderCache: new Map() };
  const statuses = ["recibido", "confirmado", "preparando", "listo", "entregado", "cancelado"];
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const money = (value) => `$${Number(value || 0).toLocaleString("es-MX")}`;
  const dateText = (value) => value ? new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Hermosillo" }).format(new Date(value)) : "Fecha no disponible";
  const dateKey = (value) => {
    if (!value) return "";
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Hermosillo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(value));
    const values = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
    return `${values.year}-${values.month}-${values.day}`;
  };

  async function request(url, options = {}) {
    const response = await fetch(url, { credentials: "same-origin", headers: { "Content-Type": "application/json", ...(options.headers || {}) }, ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "No se pudo completar la solicitud.");
    return data;
  }

  function statusLabel(status) { return ({ recibido: "Recibido", confirmado: "Confirmado", preparando: "Preparando", listo: "Listo", entregado: "Entregado", cancelado: "Cancelado" })[status] || "Recibido"; }

  function orderMarkup(order, compact = false) {
    const items = (order.items || []).map((item) => `<li><span>${Number(item.quantity) || 0} × ${escapeHtml(item.name)}<small>${escapeHtml([(item.options || []).join(" · "), (item.addOns || []).map((addon) => `${addon.quantity} × ${addon.name}`).join(" · "), item.notes ? `Nota: ${item.notes}` : ""].filter(Boolean).join(" · "))}</small></span><strong>${money(item.lineTotal)}</strong></li>`).join("");
    const delivery = order.delivery || {}, customer = order.customer || {}, payment = order.payment || {};
    const address = delivery.type === "Domicilio" ? `${delivery.address || ""}, ${delivery.neighborhood || ""}${delivery.reference ? ` · ${delivery.reference}` : ""}` : delivery.pickupAt || "Recoger en sucursal";
    const shippingPending = delivery.type === "Domicilio" && (delivery.feeStatus === "por_confirmar" || order.shipping == null);
    const pointsDiscount = Number(order.points?.discount || 0), pointsEarned = Number(order.pointsAwarded || 0);
    const digits = String(customer.phone || "").replace(/\D/g, "");
    const whatsappPhone = digits.length === 10 ? `52${digits}` : digits;
    const contactAction = whatsappPhone.length >= 12 ? `<a class="admin-order__whatsapp" href="https://wa.me/${escapeHtml(whatsappPhone)}?text=${encodeURIComponent(`Hola ${customer.name || ""}, te contactamos de Súper Kitchen para dar seguimiento a tu pedido ${order.folio || ""}.`)}" target="_blank" rel="noopener">WhatsApp</a>` : "";
    return `<article class="admin-order${compact ? " admin-order--compact" : ""}" data-order-id="${escapeHtml(order.id)}">
      <div class="admin-order__top"><div><p class="admin-order__eyebrow">${escapeHtml(order.folio || "Pedido")}</p><time>${escapeHtml(dateText(order.createdAt))}</time></div><span class="status-badge status-badge--${escapeHtml(order.status || "recibido")}">${escapeHtml(statusLabel(order.status || "recibido"))}</span></div>
      <div class="admin-order__customer"><strong>${escapeHtml(customer.name || "Cliente")}</strong><span>${customer.phone ? `<a href="tel:${escapeHtml(customer.phone)}">${escapeHtml(customer.phone)}</a>` : "Teléfono no registrado"}${contactAction ? ` · ${contactAction}` : ""}</span></div>
      <p class="admin-order__delivery"><strong>${escapeHtml(delivery.type || "Entrega")}</strong> · ${escapeHtml(address)}${shippingPending ? " · ENVÍO POR CONFIRMAR" : ""}${order.deliveryDistanceKm ? ` · Ruta ${Number(order.deliveryDistanceKm).toFixed(1)} km` : ""}</p>
      <ul class="admin-order__items">${items || "<li>Sin productos registrados</li>"}</ul>
      ${order.notes ? `<p class="admin-order__notes"><strong>Nota del pedido:</strong> ${escapeHtml(order.notes)}</p>` : ""}
      <div class="admin-order__total"><span>Subtotal</span><strong>${money(order.subtotal)}</strong></div>
      ${pointsDiscount ? `<div class="admin-order__total"><span>Descuento · ${Number(order.points?.redeemed || 0)} puntos</span><strong>−${money(pointsDiscount)}</strong></div>` : ""}
      ${pointsEarned ? `<div class="admin-order__total"><span>Puntos acreditados</span><strong>${pointsEarned}</strong></div>` : ""}
      <div class="admin-order__total"><span>Envío ${order.deliveryDistanceKm ? `· ${Number(order.deliveryDistanceKm).toFixed(1)} km` : ""}</span><strong>${shippingPending ? "Por confirmar" : money(order.shipping)}</strong></div>
      <div class="admin-order__grand-total"><span>${shippingPending ? "Total provisional" : "Total"}</span><strong>${shippingPending ? money(Number(order.subtotal || 0) - pointsDiscount) : money(order.total ?? order.subtotal)}</strong></div>
      ${compact ? "" : `<div class="admin-order__controls"><label>Pago · ${escapeHtml(payment.method || "Sin método")}
        <select class="admin-order__status" data-payment-status aria-label="Estado del pago de ${escapeHtml(order.folio || "pedido")}"><option value="pendiente" ${payment.status !== "pagado" ? "selected" : ""}>Pendiente</option><option value="pagado" ${payment.status === "pagado" ? "selected" : ""}>Pagado</option></select></label>
        <label>Estado del pedido
          <select class="admin-order__status" data-status aria-label="Estado de ${escapeHtml(order.folio || "pedido")}">${statuses.map((status) => `<option value="${status}" ${status === order.status ? "selected" : ""}>${statusLabel(status)}</option>`).join("")}</select></label></div>
        <button class="admin-order__print" type="button" data-print>IMPRIMIR COMANDA</button>`}
    </article>`;
  }

  function bindOrderActions(container) {
    if (container.dataset.actionsBound) return;
    container.dataset.actionsBound = "true";
    container.addEventListener("change", async (event) => {
      const select = event.target.closest("[data-status],[data-payment-status]");
      if (!select) return;
      const card = select.closest("[data-order-id]"), id = card?.dataset.orderId;
      if (!id) return;
      const previous = select.dataset.previous || (select.matches("[data-status]") ? "recibido" : "pendiente");
      const body = select.matches("[data-status]") ? { status: select.value } : { paymentStatus: select.value };
      select.disabled = true;
      try {
        await request(`/api/admin/orders?id=${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) });
        select.dataset.previous = select.value;
        listMessage.textContent = "Cambio guardado.";
        await Promise.all([loadDashboard(), loadOrders()]);
      } catch (error) {
        select.value = previous;
        listMessage.textContent = error.message;
      } finally { select.disabled = false; }
    });
    container.addEventListener("click", (event) => {
      const button = event.target.closest("[data-print]");
      if (!button) return;
      const card = button.closest("[data-order-id]");
      container.querySelectorAll(".print-target").forEach((item) => item.classList.remove("print-target"));
      card?.classList.add("print-target");
      window.print();
      window.setTimeout(() => card?.classList.remove("print-target"), 700);
    });
  }

  async function loadDashboard() {
    try {
      const data = await request("/api/admin/dashboard");
      $("#admin-date").textContent = data.date || "";
      $("#metric-today").textContent = String(data.todayOrders ?? 0);
      $("#metric-waiting").textContent = String(data.waiting ?? 0);
      $("#metric-active").textContent = String(data.active ?? 0);
      $("#metric-ready").textContent = String(data.ready ?? 0);
      $("#metric-paid").textContent = money(data.paidToday);
      $("#metric-shipping").textContent = String(data.shippingPending ?? 0);
    } catch (error) { listMessage.textContent = error.message; }
  }

  function filteredOrders() {
    const q = $("#order-search").value.trim().toLocaleLowerCase("es-MX");
    const status = $("#filter-status").value, delivery = $("#filter-delivery").value, payment = $("#filter-payment").value;
    const from = $("#filter-from").value, to = $("#filter-to").value;
    return state.orders.filter((order) => {
      const customer = order.customer || {}, details = order.delivery || {}, pay = order.payment || {};
      const haystack = [order.folio, customer.name, customer.phone, details.address, details.neighborhood, details.reference, details.type, pay.method, ...(order.items || []).map((item) => item.name)].join(" ").toLocaleLowerCase("es-MX");
      const key = dateKey(order.createdAt);
      return (!q || haystack.includes(q)) && (!status || order.status === status) && (!delivery || details.type === delivery)
        && (!payment || pay.status === payment || pay.method === payment) && (!from || key >= from) && (!to || key <= to);
    });
  }

  function renderOrderViews() {
    const orders = filteredOrders();
    orderList.innerHTML = orders.length ? orders.map((order) => orderMarkup(order)).join("") : '<p class="admin-empty">No hay pedidos que coincidan con estos filtros.</p>';
    bindOrderActions(orderList);
    const recent = state.orders.slice(0, 4);
    $("#admin-recent-orders").innerHTML = recent.length ? recent.map((order) => orderMarkup(order, true)).join("") : '<p class="admin-empty">Todavía no hay pedidos registrados.</p>';
    $("#orders-scope").textContent = `${orders.length} resultado${orders.length === 1 ? "" : "s"} entre ${state.orders.length} pedido${state.orders.length === 1 ? " cargado" : "s cargados"}${state.hasMore ? " recientes. Puedes cargar anteriores para ampliar la búsqueda." : "."}`;
    $("#admin-load-more").hidden = !state.hasMore;
  }

  async function loadOrders({ append = false } = {}) {
    if (!append) { state.cursor = null; state.hasMore = false; state.orders = []; }
    listMessage.textContent = append ? "Cargando pedidos anteriores…" : "Actualizando pedidos…";
    try {
      const params = new URLSearchParams({ limit: "50" });
      if (append && state.cursor) params.set("cursor", state.cursor);
      const data = await request(`/api/admin/orders?${params}`);
      const incoming = data.orders || [];
      state.orders = append ? [...state.orders, ...incoming] : incoming;
      state.cursor = data.nextCursor || null;
      state.hasMore = Boolean(data.hasMore);
      renderOrderViews();
      listMessage.textContent = "";
    } catch (error) {
      listMessage.textContent = error.message;
      if (/sesión|inicia sesión/i.test(error.message)) showLogin();
    }
  }

  async function loadCustomerPage({ append = false } = {}) {
    const container = $("#admin-customers");
    if (!append) { state.customers = []; state.customerCursor = null; state.customerHasMore = false; }
    listMessage.textContent = "Cargando perfiles…";
    try {
      const params = new URLSearchParams();
      if (append && state.customerCursor) params.set("cursor", state.customerCursor);
      const data = await request(`/api/admin/customers${params.size ? `?${params}` : ""}`);
      state.customers = append ? [...state.customers, ...(data.customers || [])] : (data.customers || []);
      state.customerCursor = data.nextCursor || null;
      state.customerHasMore = Boolean(data.hasMore);
      renderCustomers();
      listMessage.textContent = "";
    } catch (error) { listMessage.textContent = error.message; }
  }

  function renderCustomers() {
    const q = $("#customer-search").value.trim().toLocaleLowerCase("es-MX");
    const list = state.customers.filter((customer) => [customer.name, customer.email, customer.phone].join(" ").toLocaleLowerCase("es-MX").includes(q));
    $("#admin-customers").innerHTML = list.length ? list.map((customer) => `<button class="admin-customer" type="button" data-customer-id="${escapeHtml(customer.id)}"><span class="admin-customer__avatar" aria-hidden="true">${escapeHtml((customer.name || "C").trim().slice(0, 1).toLocaleUpperCase("es-MX"))}</span><span><strong>${escapeHtml(customer.name || "Cliente")}</strong><small>${escapeHtml(customer.email || "Sin correo")}${customer.phone ? ` · ${escapeHtml(customer.phone)}` : ""}</small></span><span class="admin-customer__arrow">›</span></button>`).join("") : '<p class="admin-empty">No hay perfiles que coincidan en las páginas cargadas.</p>';
    $("#admin-customers-more").hidden = !state.customerHasMore;
    $("#admin-customers").querySelectorAll("[data-customer-id]").forEach((button) => button.addEventListener("click", () => loadCustomerDetail(button.dataset.customerId)));
  }

  async function loadCustomerDetail(uid) {
    const panel = $("#customer-detail");
    panel.hidden = false;
    panel.innerHTML = '<p class="admin-empty">Cargando perfil…</p>';
    try {
      const data = await request(`/api/admin/customer?uid=${encodeURIComponent(uid)}`), customer = data.customer;
      const history = data.orders?.length ? data.orders.map((order) => `<li><span><strong>${escapeHtml(order.folio)}</strong><small>${escapeHtml(dateText(order.createdAt))} · ${escapeHtml(statusLabel(order.status))} · Pago ${escapeHtml(order.paymentStatus)}</small></span><strong>${order.total == null ? "Pendiente" : money(order.total)}</strong></li>`).join("") : "<li>Sin pedidos vinculados.</li>";
      panel.innerHTML = `<div class="admin-customer-detail__head"><div><p class="admin-eyebrow">PERFIL DE CLIENTE</p><h2>${escapeHtml(customer.name)}</h2></div><button type="button" class="admin-close" data-close-customer aria-label="Cerrar perfil">×</button></div><p>${escapeHtml(customer.email || "Sin correo")}</p><p>${customer.phone ? `<a href="tel:${escapeHtml(customer.phone)}">${escapeHtml(customer.phone)}</a>` : "Sin teléfono registrado"}</p><div class="admin-customer-points"><span>Puntos disponibles</span><strong>${Number(data.points || 0)}</strong></div><h3>Pedidos recientes</h3><ul class="admin-customer-history">${history}</ul>`;
      $("[data-close-customer]", panel).addEventListener("click", () => { panel.hidden = true; });
    } catch (error) { panel.innerHTML = `<p class="admin-error">${escapeHtml(error.message)}</p>`; }
  }

  function setView(view) {
    state.view = view;
    $$('[data-panel]').forEach((panel) => { panel.hidden = panel.dataset.panel !== view; });
    $$('[data-view]').forEach((button) => { if (button.dataset.view === view) button.setAttribute("aria-current", "page"); else button.removeAttribute("aria-current"); });
    $("#view-title").textContent = ({ home: "Resumen de hoy", orders: "Pedidos", customers: "Clientes", info: "Información operativa" })[view] || "Administración";
    if (view === "customers" && !state.customers.length) loadCustomerPage();
    if (view === "orders" && !state.orders.length) loadOrders();
  }

  async function showDashboard() {
    login.hidden = true; dashboard.hidden = false; $("#admin-logout").hidden = false;
    await Promise.all([loadDashboard(), loadOrders()]);
    setView(state.view);
  }
  function showLogin() { dashboard.hidden = true; login.hidden = false; $("#admin-logout").hidden = true; }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = loginForm.querySelector("button");
    button.disabled = true; loginMessage.textContent = "Validando acceso…";
    try {
      await request("/api/admin/auth", { method: "POST", body: JSON.stringify({ email: $("#admin-email").value.trim(), password: $("#admin-password").value }) });
      $("#admin-password").value = ""; loginMessage.textContent = ""; await showDashboard();
    } catch (error) { loginMessage.textContent = error.message; }
    finally { button.disabled = false; }
  });

  $("#admin-logout").addEventListener("click", async () => {
    await request("/api/admin/auth", { method: "DELETE" }).catch(() => {});
    state.view = "home"; showLogin();
  });
  $("#admin-refresh").addEventListener("click", async () => { await Promise.all([loadDashboard(), loadOrders()]); if (state.view === "customers") await loadCustomerPage(); });
  $$('[data-view]').forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
  $$('[data-open-view]').forEach((button) => button.addEventListener("click", () => setView(button.dataset.openView)));
  ["#order-search", "#filter-status", "#filter-delivery", "#filter-payment", "#filter-from", "#filter-to"].forEach((selector) => $(selector).addEventListener("input", renderOrderViews));
  $("#customer-search").addEventListener("input", renderCustomers);
  $("#admin-load-more").addEventListener("click", () => loadOrders({ append: true }));
  $("#admin-customers-more").addEventListener("click", () => loadCustomerPage({ append: true }));
  bindOrderActions(orderList); bindOrderActions($("#admin-recent-orders"));
  window.setInterval(() => {
    if (document.visibilityState !== "visible" || dashboard.hidden || orderList.contains(document.activeElement) || $("#customer-search") === document.activeElement) return;
    loadDashboard();
    if (state.view === "home") loadOrders();
  }, 60_000);
  request("/api/admin/auth").then(() => showDashboard()).catch(() => showLogin());
})();

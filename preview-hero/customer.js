import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, sendPasswordResetEmail, updateProfile } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const config = window.SK_FIREBASE_CONFIG;
const status = document.querySelector("#account-status");
const trigger = document.querySelector("#login-button");
const auth = getAuth(initializeApp(config));
let currentUser = null, accountData = null;
const modal = document.createElement("div");
modal.className = "customer-modal";
modal.hidden = true;
modal.innerHTML = `<section class="customer-modal__panel" role="dialog" aria-modal="true" aria-labelledby="customer-title"><button class="customer-modal__close" type="button" aria-label="Cerrar">×</button><p class="catalog__eyebrow">SÚPER KITCHEN</p><h2 id="customer-title">TU CUENTA</h2><div class="customer-modal__summary" id="customer-summary" hidden></div><form id="customer-form"><label>Nombre<input id="customer-name" autocomplete="name" maxlength="100" placeholder="Tu nombre" required></label><label>Teléfono<input id="customer-phone" type="tel" autocomplete="tel" maxlength="30" placeholder="644 000 0000"></label><label>Correo electrónico<input id="customer-email" type="email" autocomplete="email" required></label><label>Contraseña<input id="customer-password" type="password" autocomplete="current-password" minlength="6" required></label><p class="customer-modal__message" id="customer-message" role="alert"></p><button class="customer-modal__primary" id="customer-submit" type="submit">INGRESAR</button></form><div class="customer-modal__actions"><button type="button" id="customer-register">CREAR CUENTA</button><button type="button" id="customer-google">CONTINUAR CON GOOGLE</button><button type="button" id="customer-reset">RECUPERAR CONTRASEÑA</button><button type="button" id="customer-logout" hidden>CERRAR SESIÓN</button></div><div class="customer-modal__orders" id="customer-orders" hidden></div><small class="customer-modal__terms">Acumula 1 punto por cada $10 en productos elegibles. Cada punto vale $0.50; mínimo 35 puntos. Vencen a los 6 meses.</small></section>`;
document.body.append(modal);
const $ = (selector) => modal.querySelector(selector);
const api = async (path, body) => {
  const token = currentUser ? await currentUser.getIdToken() : "";
  const response = await fetch(path, { method: body ? "POST" : "GET", headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, credentials: "same-origin", body: body ? JSON.stringify(body) : undefined });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "No se pudo completar la solicitud.");
  return data;
};
function showMessage(text = "") { $("#customer-message").textContent = text; }
function open() { modal.hidden = false; document.body.classList.add("overlay-open"); showMessage(""); $("#customer-email").focus(); }
function close() { modal.hidden = true; document.body.classList.remove("overlay-open"); }
function updateMode() {
  const signedIn = Boolean(currentUser);
  $("#customer-name").required = false;
  $("#customer-title").textContent = signedIn ? "MI CUENTA" : "INICIA SESIÓN";
  $("#customer-form").hidden = signedIn;
  $("#customer-register").hidden = signedIn;
  $("#customer-google").hidden = signedIn || config.googleProviderEnabled !== true;
  $("#customer-reset").hidden = signedIn;
  $("#customer-logout").hidden = !signedIn;
  $("#customer-orders").hidden = !signedIn;
  $("#customer-summary").hidden = !signedIn;
  trigger.textContent = signedIn ? "MI CUENTA ›" : "INGRESA ›";
}
async function refreshAccount() {
  if (!currentUser) { accountData = null; status.textContent = "Acumula puntos canjeables"; document.dispatchEvent(new CustomEvent("sk-auth-changed", { detail: { user: null } })); return; }
  try {
    const [profile, points] = await Promise.all([api("/api/customer/profile"), api("/api/customer/points")]);
    accountData = { ...profile.profile, ...points };
    status.textContent = `${profile.profile.name || currentUser.displayName || currentUser.email} · ${points.points} puntos`;
    $("#customer-summary").innerHTML = `<strong>${points.points} puntos</strong><span>Saldo canjeable ${new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 2 }).format(points.value)}</span><span>1 punto por cada $10 · 1 punto = $0.50</span>`;
    $("#customer-orders").innerHTML = `<h3>ÚLTIMOS PEDIDOS</h3>${points.orders.length ? points.orders.map((order) => `<p><strong>${order.folio}</strong><span>${order.status} · ${new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(order.total || 0)}</span></p>`).join("") : "<p>Aún no tienes pedidos.</p>"}`;
    document.dispatchEvent(new CustomEvent("sk-auth-changed", { detail: { user: currentUser, points: points.points, profile: profile.profile } }));
    document.dispatchEvent(new CustomEvent("sk-points-updated", { detail: accountData }));
  } catch (error) { status.textContent = "Cuenta conectada"; document.dispatchEvent(new CustomEvent("sk-auth-changed", { detail: { user: currentUser } })); showMessage(error.message); }
}
onAuthStateChanged(auth, async (user) => { currentUser = user; updateMode(); await refreshAccount(); });
trigger.addEventListener("click", open);
modal.querySelector(".customer-modal__close").addEventListener("click", close);
modal.addEventListener("click", (event) => { if (event.target === modal) close(); });
$("#customer-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const credential = await signInWithEmailAndPassword(auth, $("#customer-email").value.trim(), $("#customer-password").value);
    currentUser = credential.user;
    if ($("#customer-name").value.trim() || $("#customer-phone").value.trim()) await api("/api/customer/profile", { name: $("#customer-name").value.trim() || credential.user.displayName || credential.user.email.split("@")[0], phone: $("#customer-phone").value.trim() });
    await refreshAccount(); updateMode();
  } catch (error) { showMessage(error.code === "auth/invalid-credential" ? "Correo o contraseña incorrectos." : error.message); }
});
$("#customer-register").addEventListener("click", async () => {
  const name = $("#customer-name").value.trim(), email = $("#customer-email").value.trim(), password = $("#customer-password").value;
  if (!name) return showMessage("Escribe tu nombre para crear la cuenta.");
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name }); currentUser = credential.user;
    await api("/api/customer/profile", { name, phone: $("#customer-phone").value.trim() });
    await refreshAccount(); updateMode();
  } catch (error) { showMessage(error.code === "auth/email-already-in-use" ? "Ese correo ya tiene cuenta. Ingresa con tu contraseña." : error.message); }
});
$("#customer-google").addEventListener("click", async () => {
  try { await signInWithPopup(auth, new GoogleAuthProvider()); await refreshAccount(); updateMode(); }
  catch (error) { showMessage(error.code === "auth/operation-not-allowed" ? "El acceso con Google aún no está habilitado en Firebase." : error.message); }
});
$("#customer-reset").addEventListener("click", async () => {
  const email = $("#customer-email").value.trim(); if (!email) return showMessage("Escribe tu correo para enviarte el enlace.");
  try { await sendPasswordResetEmail(auth, email); showMessage("Te enviamos el enlace para restablecer tu contraseña."); }
  catch (error) { showMessage(error.message); }
});
$("#customer-logout").addEventListener("click", async () => { await signOut(auth); close(); });
window.SKCustomer = { get user() { return currentUser; }, get points() { return accountData?.points || 0; }, getIdToken: () => currentUser?.getIdToken() || Promise.resolve(""), refresh: refreshAccount, open };

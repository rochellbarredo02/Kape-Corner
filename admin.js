/* Kape Corner – Admin Dashboard
   Reads the same orders saved by the shop page (js/app.js) from localStorage.
   NOTE: The login is a front-end demo only. It is NOT real security. */
"use strict";

/* ---------- Constants ---------- */
const ORDERS_KEY = "kapeCorner.orders.v1";        // same key used by app.js
const CUSTOMERS_KEY = "kapeCorner.customers.v1";  // optional: registered accounts, if you have them
const SESSION_KEY = "kapeCorner.adminSession";
const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";
const STATUSES = ["Pending", "Preparing", "Ready", "Completed", "Cancelled"];
const LOCKED = ["Completed", "Cancelled"];

/* ---------- Helpers ---------- */
const $ = (sel) => document.querySelector(sel);
const peso = 👎 => "₱" + Number(n || 0).toFixed(2);

function esc(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

function toast(message, isError = false) {
  const el = $("#toast");
  el.textContent = message;
  el.className = "toast show" + (isError ? " error" : "");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.className = "toast"; }, 3000);
}

/** Read a list from localStorage safely (never crashes on bad data). */
function loadList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn("Could not read " + key, err);
    return [];
  }
}

function loadOrders() {
  return loadList(ORDERS_KEY).filter(
    (o) => o && typeof o.ref === "string" && Array.isArray(o.items) && STATUSES.includes(o.status)
  );
}

function saveOrders(orders) {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch (err) {
    toast("Could not save: browser storage is unavailable or full.", true);
  }
}

/* ---------- Login / logout (demo) ---------- */
function isLoggedIn() {
  try { return sessionStorage.getItem(SESSION_KEY) === "yes"; } catch (e) { return false; }
}

function showScreen() {
  const ok = isLoggedIn();
  $("#loginBox").hidden = ok;
  $("#dashboard").hidden = !ok;
  $("#logoutBtn").hidden = !ok;
  if (ok) renderAll();
}

$("#loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const user = $("#adminUser").value.trim();
  const pass = $("#adminPass").value;
  if (!user || !pass) {
    $("#loginError").textContent = "Enter both username and password.";
    return;
  }
  if (user !== ADMIN_USER || pass !== ADMIN_PASS) {
    $("#loginError").textContent = "Wrong username or password.";
    return;
  }
  sessionStorage.setItem(SESSION_KEY, "yes");
  $("#loginError").textContent = "";
  $("#loginForm").reset();
  showScreen();
});

$("#logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem(SESSION_KEY);
  showScreen();
});

/* ---------- Dashboard stats ---------- */
function renderStats(orders, customers) {
  $("#statTotal").textContent = orders.length;
  $("#statPending").textContent = orders.filter((o) => o.status === "Pending").length;
  const sales = orders.filter((o) => o.status === "Completed").reduce((n, o) => n + (Number(o.total) || 0), 0);
  $("#statRevenue").textContent = peso(sales);
  $("#statCustomers").textContent = customers.length;
}

/* ---------- Order management ---------- */
function renderOrders(orders) {
  const q = $("#orderSearch").value.trim().toLowerCase();
  const status = $("#orderStatus").value;

  const list = orders.filter((o) =>
    (status === "all" || o.status === status) &&
    (!q ||
      String(o.name).toLowerCase().includes(q) ||
      String(o.phone).toLowerCase().includes(q) ||
      o.ref.toLowerCase().includes(q)));

  const body = $("#adminOrders");
  const empty = $("#ordersEmpty");

  if (list.length === 0) {
    body.innerHTML = "";
    empty.hidden = false;
    empty.textContent = orders.length === 0
      ? "No orders yet. Orders placed on the shop page in this browser will appear here."
      : "No orders match your search or filter.";
    return;
  }
  empty.hidden = true;

  body.innerHTML = list.map((o) => {
    const locked = LOCKED.includes(o.status);
    const options = o.status === "Cancelled"
      ? "<option>Cancelled</option>"
      : STATUSES.filter((s) => s !== "Cancelled")
          .map((s) => <option ${s === o.status ? "selected" : ""}>${s}</option>).join("");
    return `
      <tr>
        <td class="mono">${esc(o.ref)}</td>
        <td>${esc(o.name)}<br><span class="muted small">${esc(o.phone)}</span></td>
        <td>${esc(o.type)}</td>
        <td>${peso(o.total)}</td>
        <td>
          <span class="status ${o.status}">${o.status}</span><br>
          <select data-status="${esc(o.ref)}" aria-label="Change status of ${esc(o.ref)}" ${locked ? "disabled" : ""}>${options}</select>
        </td>
        <td>
          <div class="cell-actions">
            <button type="button" class="btn btn-small" data-view="${esc(o.ref)}">View</button>
            <button type="button" class="btn btn-small btn-danger" data-cancel="${esc(o.ref)}" ${locked ? "disabled" : ""}>Cancel</button>
            <button type="button" class="btn btn-small btn-danger" data-delete="${esc(o.ref)}">Delete</button>
          </div>
        </td>
      </tr>`;
  }).join("");
}

const findOrder = (orders, ref) => orders.find((o) => o.ref === ref);

$("#adminOrders").addEventListener("change", (e) => {
  const sel = e.target.closest("[data-status]");
  if (!sel) return;
  const orders = loadOrders();
  const o = findOrder(orders, sel.dataset.status);
  if (!o || LOCKED.includes(o.status)) return;
  o.status = sel.value;
  saveOrders(orders);
  renderAll();
  toast(${o.ref} is now ${o.status}.);
});

$("#adminOrders").addEventListener("click", (e) => {
  const view = e.target.closest("[data-view]");
  const cancel = e.target.closest("[data-cancel]");
  const del = e.target.closest("[data-delete]");
  let orders = loadOrders();

  if (view) {
    const o = findOrder(orders, view.dataset.view);
    if (o) openDialog(o);
  }
  if (cancel) {
    const o = findOrder(orders, cancel.dataset.cancel);
    if (o && confirm(Cancel order ${o.ref}? This cannot be undone.)) {
      o.status = "Cancelled";
      saveOrders(orders);
      renderAll();
      toast(${o.ref} was cancelled.);
    }
  }
  if (del) {
    const o = findOrder(orders, del.dataset.delete);
    if (o && confirm(Delete order ${o.ref} permanently?)) {
      orders = orders.filter((x) => x.ref !== o.ref);
      saveOrders(orders);
      renderAll();
      toast(${o.ref} was deleted.);
    }
  }
});

$("#orderSearch").addEventListener("input", () => renderOrders(loadOrders()));
$("#orderStatus").addEventListener("change", () => renderOrders(loadOrders()));

/* ---------- Order details dialog ---------- */
function openDialog(o) {
  $("#odTitle").textContent = "Order " + o.ref;
  const items = o.items.map((i) => <li>${esc(i.name)} × ${i.qty} — ${peso(i.price * i.qty)}</li>).join("");
  $("#odBody").innerHTML = `
    <p><strong>${esc(o.name)}</strong> · ${esc(o.phone)}</p>
    <p>${esc(o.type)}${o.address ? " to " + esc(o.address) : ""} · Payment: ${esc(o.payment)} (simulated)</p>
    <ul class="dlg-items">${items}</ul>
    <p>Subtotal ${peso(o.subtotal)} · Delivery ${peso(o.fee)} · <strong>Total ${peso(o.total)}</strong></p>
    ${o.notes ? <p>Notes: ${esc(o.notes)}</p> : ""}
    <p>Status: <span class="status ${o.status}">${o.status}</span></p>
    <p class="muted small">Placed ${new Date(o.createdAt).toLocaleString()}</p>`;
  $("#orderDialog").showModal();
}
$("#odClose").addEventListener("click", () => $("#orderDialog").close());

/* ---------- Customer accounts ---------- */
/** Combine registered accounts (if any) with customers found in orders. */
function buildCustomers(orders) {
  const map = new Map();   // key: mobile number

  loadList(CUSTOMERS_KEY).forEach((c) => {
    if (!c) return;
    const phone = String(c.phone || c.mobile || "").trim();
    const name = String(c.name || c.fullName || c.username || "").trim();
    if (!phone && !name) return;
    map.set(phone || name, { name, phone, orders: 0, spent: 0, last: null });
  });

  orders.forEach((o) => {
    const key = String(o.phone || o.name);
    if (!map.has(key)) map.set(key, { name: o.name, phone: o.phone, orders: 0, spent: 0, last: null });
    const c = map.get(key);
    c.orders += 1;
    if (o.status !== "Cancelled") c.spent += Number(o.total) || 0;
    if (!c.last || new Date(o.createdAt) > new Date(c.last)) c.last = o.createdAt;
  });

  return [...map.values()];
}

function renderCustomers(customers) {
  const q = $("#customerSearch").value.trim().toLowerCase();
  const list = customers.filter((c) =>
    !q || String(c.name).toLowerCase().includes(q) || String(c.phone).toLowerCase().includes(q));

  const body = $("#adminCustomers");
  const empty = $("#customersEmpty");

  if (list.length === 0) {
    body.innerHTML = "";
    empty.hidden = false;
    empty.textContent = customers.length === 0
      ? "No customers yet. They appear here after they place an order."
      : "No customers match your search.";
    return;
  }
  empty.hidden = true;

  body.innerHTML = list.map((c) => `
    <tr>
      <td>${esc(c.name)}</td>
      <td>${esc(c.phone)}</td>
      <td>${c.orders}</td>
      <td>${peso(c.spent)}</td>
      <td>${c.last ? new Date(c.last).toLocaleDateString() : "—"}</td>
    </tr>`).join("");
}

$("#customerSearch").addEventListener("input", () => renderCustomers(buildCustomers(loadOrders())));

/* ---------- Render everything ---------- */
function renderAll() {
  const orders = loadOrders();
  const customers = buildCustomers(orders);
  renderStats(orders, customers);
  renderOrders(orders);
  renderCustomers(customers);
}

// If an order is placed in another tab, refresh automatically
window.addEventListener("storage", (e) => {
  if (e.key === ORDERS_KEY && isLoggedIn()) renderAll();
});

/* ---------- Start ---------- */
showScreen();

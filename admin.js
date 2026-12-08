const ORDERS_KEY = "kapeCorner.orders.v1";
const USERS_KEY = "kapeCorner.users.v1";
const SESSION_KEY = "kapeCorner.session.v1";

const STATUSES = [
  "Pending",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled"
];

const session = JSON.parse(
  localStorage.getItem(SESSION_KEY) || "null"
);

// Only an admin session can open this dashboard
if (!session || session.role !== "admin") {
  window.location.href = "login.html";
}

const ordersContainer = document.getElementById("adminOrders");
const customersContainer = document.getElementById("adminCustomers");
const logoutBtn = document.getElementById("logoutBtn");

function getOrders() {
  return JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
}

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function formatMoney(amount) {
  return "₱" + Number(amount || 0).toFixed(2);
}

function formatDate(date) {
  if (!date) return "No date";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return parsedDate.toLocaleString();
}

// DISPLAY ALL ORDERS
function renderOrders() {
  const orders = getOrders();

  if (!ordersContainer) return;

  if (orders.length === 0) {
    ordersContainer.innerHTML = "<p>No orders yet.</p>";
    return;
  }

  ordersContainer.innerHTML = orders.map(order => {
    const items = Array.isArray(order.items)
      ? order.items.map(item =>
          <li>${escapeHTML(item.name)} × ${Number(item.qty || 0)}</li>
        ).join("")
      : "";

    const options = STATUSES.map(status => `
      <option value="${status}"
        ${order.status === status ? "selected" : ""}>
        ${status}
      </option>
    `).join("");

    return `
      <article class="admin-order">
        <h4>Order: ${escapeHTML(order.id)}</h4>

        <p><strong>Customer:</strong> ${escapeHTML(order.name)}</p>
        <p><strong>Phone:</strong> ${escapeHTML(order.phone)}</p>
        <p><strong>Order Type:</strong> ${escapeHTML(order.type)}</p>
        <p><strong>Address:</strong> ${escapeHTML(order.address || "Pickup")}</p>
        <p><strong>Payment:</strong> ${escapeHTML(order.payment)}</p>
        <p><strong>Date:</strong> ${escapeHTML(formatDate(order.date))}</p>

        <p><strong>Items:</strong></p>
        <ul>${items}</ul>

        <p><strong>Total:</strong> ${formatMoney(order.total)}</p>

        <label>
          <strong>Order Status:</strong>
          <select class="status-select"
            data-order-id="${escapeHTML(order.id)}">
            ${options}
          </select>
        </label>

        <hr>
      </article>
    `;
  }).join("");
}

// DISPLAY REGISTERED CUSTOMERS
function renderCustomers() {
  const users = getUsers();

  if (!customersContainer) return;

  if (users.length === 0) {
    customersContainer.innerHTML = "<p>No registered customers yet.</p>";
    return;
  }

  customersContainer.innerHTML = users.map(user => `
    <div class="admin-customer">
      <p><strong>Name:</strong> ${escapeHTML(user.name)}</p>
      <p><strong>Email:</strong> ${escapeHTML(user.email)}</p>
      <hr>
    </div>
  `).join("");
}

// UPDATE ORDER STATUS
if (ordersContainer) {
  ordersContainer.addEventListener("change", function(event) {
    if (!event.target.matches(".status-select")) return;

    const orderId = event.target.dataset.orderId;
    const newStatus = event.target.value;

    if (!STATUSES.includes(newStatus)) return;

    const orders = getOrders();
    const order = orders.find(item => item.id === orderId);

    if (!order) return;

    order.status = newStatus;

    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

    alert("Order status updated!");
    renderOrders();
  });
}

// LOGOUT
if (logoutBtn) {
  logoutBtn.addEventListener("click", function() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "login.html";
  });
}

// INITIAL DISPLAY
renderOrders();
renderCustomers();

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

// CHECK ADMIN SESSION
if (!session || session.role !== "admin") {
  window.location.href = "login.html";
}

const ordersContainer = document.getElementById("adminOrders");
const customersContainer = document.getElementById("adminCustomers");
const logoutBtn = document.getElementById("logoutBtn");

// GET DATA
function getOrders() {
  return JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
}

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

// SAVE DATA
function saveOrders(orders) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// ESCAPE HTML
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// DISPLAY ORDERS
function renderOrders() {
  const orders = getOrders();

  if (!ordersContainer) return;

  if (!orders.length) {
    ordersContainer.innerHTML =
      "<p>No customer orders yet.</p>";
    return;
  }

  ordersContainer.innerHTML = orders.map(order => {
    const items = Array.isArray(order.items)
      ? order.items.map(item => `
          <li>
            ${escapeHTML(item.name || item.title)}
            x${Number(item.quantity || item.qty || 1)}
          </li>
        `).join("")
      : "";

    const currentStatus = STATUSES.includes(order.status)
      ? order.status
      : "Pending";

    return `
      <div class="admin-order-card">

        <h3>Order #${escapeHTML(order.id)}</h3>

        <p><strong>Customer:</strong>
          ${escapeHTML(order.name)}</p>

        <p><strong>Phone:</strong>
          ${escapeHTML(order.phone)}</p>

        <p><strong>Order Type:</strong>
          ${escapeHTML(order.type)}</p>

        <p><strong>Address:</strong>
          ${escapeHTML(order.address || "Pickup")}</p>

        <p><strong>Payment:</strong>
          ${escapeHTML(order.payment)}</p>

        <p><strong>Date:</strong>
          ${escapeHTML(order.date)}</p>

        <p><strong>Items:</strong></p>
        <ul>${items}</ul>

        <p class="order-total">
          Total: ₱${Number(order.total || 0).toFixed(2)}
        </p>

        <label>Order Status:</label>

        <select
          class="status-select"
          data-id="${escapeHTML(order.id)}"
        >
          ${STATUSES.map(status => `
            <option value="${status}"
              ${currentStatus === status ? "selected" : ""}>
              ${status}
            </option>
          `).join("")}
        </select>

      </div>
    `;
  }).join("");
}

// UPDATE ORDER STATUS
if (ordersContainer) {
  ordersContainer.addEventListener("change", function(e) {
    if (!e.target.matches(".status-select")) return;

    const orderId = e.target.dataset.id;
    const newStatus = e.target.value;

    if (!STATUSES.includes(newStatus)) return;

    const orders = getOrders();

    const updatedOrders = orders.map(order => {
      if (String(order.id) === orderId) {
        return {
          ...order,
          status: newStatus
        };
      }

      return order;
    });

    saveOrders(updatedOrders);
    renderOrders();

    alert("Order status updated!");
  });
}

// DISPLAY CUSTOMER ACCOUNTS
function renderCustomers() {
  if (!customersContainer) return;

  const users = getUsers();

  if (!users.length) {
    customersContainer.innerHTML =
      "<p>No customer accounts yet.</p>";
    return;
  }

  customersContainer.innerHTML = users.map((user, index) => `
    <div class="admin-customer-card">

      <div>
        <h3>${escapeHTML(user.name)}</h3>
        <p>${escapeHTML(user.email)}</p>
      </div>

      <button
        class="delete-customer-btn"
        data-index="${index}"
        type="button">
        Delete Account
      </button>

    </div>
  `).join("");
}

// DELETE CUSTOMER ACCOUNT
if (customersContainer) {
  customersContainer.addEventListener("click", function(e) {
    const button = e.target.closest(".delete-customer-btn");

    if (!button) return;

    const index = Number(button.dataset.index);
    const users = getUsers();

    if (!Number.isInteger(index) || !users[index]) return;

    const confirmed = confirm(
      "Are you sure you want to delete this customer account?"
    );

    if (!confirmed) return;

    users.splice(index, 1);

    saveUsers(users);
    renderCustomers();

    alert("Customer account deleted successfully!");
  });
}

// LOGOUT
if (logoutBtn) {
  logoutBtn.addEventListener("click", function() {
    const confirmed = confirm("Are you sure you want to logout?");

    if (!confirmed) return;

    localStorage.removeItem(SESSION_KEY);
    window.location.href = "login.html";
  });
}

// INITIAL DISPLAY
renderOrders();
renderCustomers();
Compose
Write to Aubrey Carlos

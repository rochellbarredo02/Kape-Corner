const STORAGE_KEY = "kapeCorner.orders.v1";
const CART_KEY = "kapeCorner.cart.v1";

const DELIVERY_FEE = 40;
const MAX_QTY = 20;

const STATUSES = [
  "Pending",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled"
];

const LOCKED = ["Completed", "Cancelled"];

const $ = (selector) => document.querySelector(selector);

/* ==========================================
   MENU PRODUCTS
========================================== */
const MENU = [
  {
    id: "d1",
    name: "Ube Latte",
    category: "Drinks",
    price: 120,
    description: "Creamy coffee with delicious ube flavor.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "d2",
    name: "Kapeng Barako",
    category: "Drinks",
    price: 85,
    description: "Traditional strong Filipino coffee.",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "d3",
    name: "Caramel Iced Coffee",
    category: "Drinks",
    price: 130,
    description: "Refreshing iced coffee with caramel.",
    image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "d4",
    name: "Calamansi Cooler",
    category: "Drinks",
    price: 75,
    description: "Refreshing Filipino calamansi drink.",
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "b1",
    name: "Ensaymada",
    category: "Bread & Pastry",
    price: 55,
    description: "Soft Filipino bread topped with cheese.",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "b2",
    name: "Pandesal (6 pcs)",
    category: "Bread & Pastry",
    price: 45,
    description: "Freshly baked Filipino bread.",
    image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "b3",
    name: "Ube Cheese Roll",
    category: "Bread & Pastry",
    price: 65,
    description: "Soft ube bread with creamy cheese.",
    image: "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "b4",
    name: "Banana Bread Slice",
    category: "Bread & Pastry",
    price: 50,
    description: "Moist and freshly baked banana bread.",
    image: "https://images.unsplash.com/photo-1608198093002-ad4e005484e5?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "m1",
    name: "Tapsilog",
    category: "Meals",
    price: 145,
    description: "Beef tapa, garlic rice, and egg.",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "m2",
    name: "Longsilog",
    category: "Meals",
    price: 135,
    description: "Filipino longganisa with rice and egg.",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "m3",
    name: "Chicken Sandwich",
    category: "Meals",
    price: 110,
    description: "Delicious chicken sandwich.",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "m4",
    name: "Pancit Canton",
    category: "Meals",
    price: 100,
    description: "Filipino-style stir-fried noodles.",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=700&auto=format&fit=crop&q=80"
  }
];

/* ==========================================
   GLOBAL DATA
========================================== */

let cart = loadCart();
let orders = loadOrders();
let editingOrderId = null;

/* ==========================================
   STORAGE FUNCTIONS
========================================== */

function loadOrders() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveOrders() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function loadCart() {
  try {
    const data = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

/* ==========================================
   GENERAL FUNCTIONS
========================================== */

function peso(amount) {
  return "₱" + Number(amount).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function generateReference() {
  const date = new Date();
  const datePart =
    date.getFullYear().toString() +
    String(date.getMonth() + 1).padStart(2, "0") +
    String(date.getDate()).padStart(2, "0");

  return "KC-" + datePart + "-" +
    Math.floor(1000 + Math.random() * 9000);
}

function showToast(message, bad = false) {
  const toast = $("#toast");

  toast.textContent = message;
  toast.classList.toggle("bad", bad);
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function getOrderType() {
  return $('input[name="type"]:checked').value;
}

function getSubtotal(items) {
  return items.reduce((total, item) => {
    return total + item.price * item.qty;
  }, 0);
}

/* ==========================================
   MENU DISPLAY
========================================== */

function renderMenu() {
  const grid = $("#menuGrid");
  const search = $("#menuSearch").value.toLowerCase().trim();
  const filter = $("#menuFilter").value;

  const filtered = MENU.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(search) ||
      item.description.toLowerCase().includes(search);

    const matchesCategory =
      filter === "all" || item.category === filter;

    return matchesSearch && matchesCategory;
  });

  grid.innerHTML = filtered.map(item => `
    <article class="card">
      <img
        src="${escapeHTML(item.image)}"
        alt="${escapeHTML(item.name)}"
        loading="lazy"
        onerror="this.onerror=null;this.style.display='none';"
      >

      <div class="card-body">
        <span class="cat">${escapeHTML(item.category)}</span>
        <h3>${escapeHTML(item.name)}</h3>
        <p>${escapeHTML(item.description)}</p>
        <span class="price">${peso(item.price)}</span>

        <button
          class="btn btn-primary btn-sm"
          type="button"
          data-add="${item.id}">
          Add to cart
        </button>
      </div>
    </article>
  `).join("");

  $("#menuEmpty").hidden = filtered.length !== 0;
}


/* ==========================================
   ADD TO CART
========================================== */

function addToCart(id) {
  const product = MENU.find(item => item.id === id);

  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    if (existing.qty >= MAX_QTY) {
      showToast("Maximum quantity is 20.", true);
      return;
    }

    existing.qty++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1
    });
  }

  saveCart();
  renderCart();

  showToast(product.name + " added to cart!");
}

/* ==========================================
   CART FUNCTIONS
========================================== */

function changeQuantity(id, amount) {
  const item = cart.find(product => product.id === id);

  if (!item) return;

  item.qty += amount;

  if (item.qty <= 0) {
    cart = cart.filter(product => product.id !== id);
  } else if (item.qty > MAX_QTY) {
    item.qty = MAX_QTY;
    showToast("Maximum quantity is 20.", true);
  }

  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);

  saveCart();
  renderCart();

  showToast("Item removed from cart.");
}

function renderCart() {
  const box = $("#cartBox");

  if (cart.length === 0) {
    box.innerHTML = `
      <p class="empty">
        Your cart is empty. Browse the menu to add items.
      </p>
    `;
    updateTotal();
    return;
  }

  box.innerHTML = `
    ${cart.map(item => `
      <div class="cart-line">

<img
  src="${escapeHTML(item.image)}"
  alt="${escapeHTML(item.name)}"
  onerror="this.style.display='none';"
>

        <div class="info">
          <strong>${escapeHTML(item.name)}</strong>
          <p>${peso(item.price)}</p>
        </div>

        <div class="qty">
          <button type="button" data-minus="${item.id}">−</button>
          <span>${item.qty}</span>
          <button type="button" data-plus="${item.id}">+</button>
        </div>

        <button
          type="button"
          class="btn btn-danger btn-sm"
          data-remove="${item.id}">
          Remove
        </button>

      </div>
    `).join("")}

    <div class="totals">
      <span>Subtotal</span>
      <strong>${peso(getSubtotal(cart))}</strong>

      <span>Delivery fee</span>
      <strong>${peso(getOrderType() === "Delivery" ? DELIVERY_FEE : 0)}</strong>

      <span class="grand">Total</span>
      <strong class="grand">${peso(
        getSubtotal(cart) +
        (getOrderType() === "Delivery" ? DELIVERY_FEE : 0)
      )}</strong>
    </div>
  `;

  updateTotal();
}

function updateTotal() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  $("#orderCount").textContent = count;
}

/* ==========================================
   DELIVERY ADDRESS
========================================== */

function updateDelivery() {
  const isDelivery = getOrderType() === "Delivery";

  $("#addressField").hidden = !isDelivery;

  $("#custAddress").required = isDelivery;

  renderCart();
}

/* ==========================================
   FORM VALIDATION
========================================== */

function clearErrors() {
  document.querySelectorAll(".error").forEach(error => {
    error.textContent = "";
  });

  document.querySelectorAll(".invalid").forEach(input => {
    input.classList.remove("invalid");
  });
}

function setError(input, message, errorId) {
  input.classList.add("invalid");
  $("#" + errorId).textContent = message;
}

function validateOrder() {
  clearErrors();

  let valid = true;

  const name = $("#custName");
  const phone = $("#custPhone");
  const address = $("#custAddress");

  if (name.value.trim().length < 2) {
    setError(name, "Please enter your full name.", "err-name");
    valid = false;
  }

  const cleanPhone = phone.value.replace(/[\s-]/g, "");

  if (!/^09\d{9}$/.test(cleanPhone)) {
    setError(phone, "Enter a valid 11-digit mobile number.", "err-phone");
    valid = false;
  }

  if (
    getOrderType() === "Delivery" &&
    address.value.trim().length < 5
  ) {
    setError(
      address,
      "Please enter your complete delivery address.",
      "err-address"
    );
    valid = false;
  }

  if (cart.length === 0) {
    showToast("Please add items to your cart first.", true);
    valid = false;
  }

  return valid;
}

/* ==========================================
   PLACE ORDER
========================================== */

function placeOrder(event) {
  event.preventDefault();

  if (!validateOrder()) return;

  const type = getOrderType();
  const subtotal = getSubtotal(cart);
  const deliveryFee = type === "Delivery" ? DELIVERY_FEE : 0;

  const order = {
    id: generateReference(),
    name: $("#custName").value.trim(),
    phone: $("#custPhone").value.trim(),
    address: type === "Delivery"
      ? $("#custAddress").value.trim()
      : "",
    type: type,
    payment: $("#custPayment").value,
    notes: $("#custNotes").value.trim(),
    items: cart.map(item => ({ ...item })),
    subtotal: subtotal,
    deliveryFee: deliveryFee,
    total: subtotal + deliveryFee,
    status: "Pending",
    date: new Date().toISOString()
  };

  orders.unshift(order);

  saveOrders();

  cart = [];
  saveCart();

  renderCart();
  renderRecords();
  showConfirmation(order);

  $("#orderForm").reset();
  updateDelivery();

  showToast("Your order has been placed!");
}

/* ==========================================
   ORDER CONFIRMATION
========================================== */

function showConfirmation(order) {
  const section = $("#confirmation");

  section.hidden = false;

  $("#confirmBox").innerHTML = `
    <h3>Thank you, ${escapeHTML(order.name)}!</h3>

    <p>Your order has been successfully placed.</p>

    <p><strong>Reference:</strong> ${escapeHTML(order.id)}</p>

    <p><strong>Order type:</strong> ${escapeHTML(order.type)}</p>

    <p><strong>Payment:</strong> ${escapeHTML(order.payment)}</p>

    <p><strong>Status:</strong>
      <span class="status">Pending</span>
    </p>

    <h3>Order summary</h3>

    <ul class="summary-list">
      ${order.items.map(item => `
        <li>
          ${escapeHTML(item.name)} × ${item.qty}
          — ${peso(item.price * item.qty)}
        </li>
      `).join("")}
    </ul>

    <p>Subtotal: ${peso(order.subtotal)}</p>
    <p>Delivery fee: ${peso(order.deliveryFee)}</p>

    <p class="grand">Total: ${peso(order.total)}</p>

    <a href="#records" class="btn btn-primary">
      Track my order
    </a>
  `;

  section.scrollIntoView({ behavior: "smooth" });
}

/* ==========================================
   MY ORDERS DISPLAY
========================================== */

function renderRecords() {
  const box = $("#recordsList");

  const search = $("#searchBox").value.toLowerCase().trim();
  const filter = $("#statusFilter").value;

  const filtered = orders.filter(order => {
    const matchesSearch =
      order.name.toLowerCase().includes(search) ||
      order.id.toLowerCase().includes(search);

    const matchesStatus =
      filter === "all" || order.status === filter;

    return matchesSearch && matchesStatus;
  });

  if (filtered.length === 0) {
    box.innerHTML = `
      <div class="panel empty">
        No orders found.
      </div>
    `;
    return;
  }

  box.innerHTML = filtered.map(order => {
    const locked = LOCKED.includes(order.status);

    return `
      <article class="card record">

        <h3>${escapeHTML(order.name)}</h3>

        <p><strong>Reference:</strong> ${escapeHTML(order.id)}</p>

        <p><strong>Date:</strong>
          ${new Date(order.date).toLocaleString("en-PH")}
        </p>

        <p><strong>Order type:</strong> ${escapeHTML(order.type)}</p>

        <p><strong>Payment:</strong> ${escapeHTML(order.payment)}</p>

        <p><strong>Mobile:</strong> ${escapeHTML(order.phone)}</p>

        ${order.address ? `
          <p><strong>Address:</strong> ${escapeHTML(order.address)}</p>
        ` : ""}

        <h4>Items</h4>

        <ul class="summary-list">
          ${order.items.map(item => `
            <li>
              ${escapeHTML(item.name)} × ${item.qty}
            </li>
          `).join("")}
        </ul>

        <p><strong>Total:</strong> ${peso(order.total)}</p>

        <p>
          <strong>Status:</strong>
          <span class="status ${escapeHTML(order.status)}">
            ${escapeHTML(order.status)}
          </span>
        </p>

        ${!locked ? `
          <div class="field">
            <label>Update status</label>
            <select data-status="${escapeHTML(order.id)}">
              ${STATUSES.filter(status => status !== "Cancelled" || order.status !== "Pending" ? true : true)
                .map(status => `
                  <option
                    value="${status}"
                    ${order.status === status ? "selected" : ""}
                  >
                    ${status}
                  </option>
                `).join("")}
            </select>
          </div>
        ` : ""}

        <div class="row">

          <button
            type="button"
            class="btn btn-sm"
            data-view="${escapeHTML(order.id)}">
            View / Edit
          </button>

          ${!locked ? `
            <button
              type="button"
              class="btn btn-danger btn-sm"
              data-cancel="${escapeHTML(order.id)}">
              Cancel
            </button>
          ` : ""}

          <button
            type="button"
            class="btn btn-danger btn-sm"
            data-delete="${escapeHTML(order.id)}">
            Delete
          </button>

        </div>

      </article>
    `;
  }).join("");
}

/* ==========================================
   UPDATE ORDER STATUS
========================================== */

function updateStatus(id, status) {
  const order = orders.find(item => item.id === id);

  if (!order) return;

  if (LOCKED.includes(order.status)) {
    showToast("This order can no longer be updated.", true);
    return;
  }

  if (!STATUSES.includes(status)) return;

  order.status = status;

  saveOrders();
  renderRecords();

  showToast("Order status updated to " + status + ".");
}

/* ==========================================
   CANCEL ORDER
========================================== */

function cancelOrder(id) {
  const order = orders.find(item => item.id === id);

  if (!order || LOCKED.includes(order.status)) return;

  if (!confirm("Are you sure you want to cancel this order?")) {
    return;
  }

  order.status = "Cancelled";

  saveOrders();
  renderRecords();

  showToast("Order cancelled.");
}

/* ==========================================
   DELETE ORDER
========================================== */

function deleteOrder(id) {
  if (!confirm("Permanently delete this order?")) return;

  orders = orders.filter(order => order.id !== id);

  saveOrders();
  renderRecords();

  showToast("Order deleted.");
}

/* ==========================================
   VIEW AND EDIT ORDER
========================================== */

function viewOrder(id) {
  const order = orders.find(item => item.id === id);

  if (!order) return;

  editingOrderId = id;

  $("#dlgItems").innerHTML = `
    <div class="panel">
      <p><strong>Reference:</strong> ${escapeHTML(order.id)}</p>
      <p><strong>Status:</strong> ${escapeHTML(order.status)}</p>

      <ul class="summary-list">
        ${order.items.map(item => `
          <li>${escapeHTML(item.name)} × ${item.qty}</li>
        `).join("")}
      </ul>

      <p><strong>Total:</strong> ${peso(order.total)}</p>
    </div>
  `;

  $("#editName").value = order.name;
  $("#editPhone").value = order.phone;
  $("#editNotes").value = order.notes || "";

  const locked = LOCKED.includes(order.status);

  $("#editName").disabled = locked;
  $("#editPhone").disabled = locked;
  $("#editNotes").disabled = locked;
  $("#dlgSave").hidden = locked;

  clearErrors();

  $("#detailsDialog").showModal();
}

/* ==========================================
   SAVE EDITED ORDER
========================================== */

function saveEdit(event) {
  event.preventDefault();

  const order = orders.find(item => item.id === editingOrderId);

  if (!order || LOCKED.includes(order.status)) return;

  clearErrors();

  let valid = true;

  const name = $("#editName");
  const phone = $("#editPhone");

  if (name.value.trim().length < 2) {
    setError(name, "Enter a valid full name.", "err-editName");
    valid = false;
  }

  const cleanPhone = phone.value.replace(/[\s-]/g, "");

  if (!/^09\d{9}$/.test(cleanPhone)) {
    setError(phone, "Enter a valid 11-digit number.", "err-editPhone");
    valid = false;
  }

  if (!valid) return;

  order.name = name.value.trim();
  order.phone = phone.value.trim();
  order.notes = $("#editNotes").value.trim();

  saveOrders();
  renderRecords();

  $("#detailsDialog").close();

  showToast("Order details updated.");
}

/* ==========================================
   SAMPLE ORDERS
========================================== */

function loadSampleOrders() {
  if (orders.length > 0) {
    showToast("Orders already exist. Sample orders not added.", true);
    return;
  }

  const now = new Date();

  orders = [
    {
      id: generateReference(),
      name: "Juan Dela Cruz",
      phone: "09123456789",
      address: "",
      type: "Pickup",
      payment: "Cash",
      notes: "",
      items: [
        { id: "d1", name: "Ube Latte", price: 120, qty: 2 },
        { id: "b2", name: "Pandesal (6 pcs)", price: 45, qty: 1 }
      ],
      subtotal: 285,
      deliveryFee: 0,
      total: 285,
      status: "Pending",
      date: now.toISOString()
    },
    {
      id: generateReference(),
      name: "Maria Santos",
      phone: "09987654321",
      address: "Malolos, Bulacan",
      type: "Delivery",
      payment: "GCash",
      notes: "Please handle with care.",
      items: [
        { id: "m1", name: "Tapsilog", price: 145, qty: 1 },
        { id: "d3", name: "Caramel Iced Coffee", price: 130, qty: 1 }
      ],
      subtotal: 275,
      deliveryFee: 40,
      total: 315,
      status: "Preparing",
      date: new Date(now.getTime() - 3600000).toISOString()
    }
  ];

  saveOrders();
  renderRecords();

  showToast("Sample orders loaded!");
}

/* ==========================================
   EVENT LISTENERS
========================================== */

// Menu search
$("#menuSearch").addEventListener("input", renderMenu);

// Menu category filter
$("#menuFilter").addEventListener("change", renderMenu);

// Add items to cart
$("#menuGrid").addEventListener("click", event => {
  const button = event.target.closest("[data-add]");

  if (button) {
    addToCart(button.dataset.add);
  }
});

// Cart buttons
$("#cartBox").addEventListener("click", event => {
  const plus = event.target.closest("[data-plus]");
  const minus = event.target.closest("[data-minus]");
  const remove = event.target.closest("[data-remove]");

  if (plus) changeQuantity(plus.dataset.plus, 1);
  if (minus) changeQuantity(minus.dataset.minus, -1);
  if (remove) removeFromCart(remove.dataset.remove);
});

// Pickup / Delivery
document.querySelectorAll('input[name="type"]').forEach(radio => {
  radio.addEventListener("change", updateDelivery);
});

// Place order
$("#orderForm").addEventListener("submit", placeOrder);

// Search orders
$("#searchBox").addEventListener("input", renderRecords);

// Filter orders
$("#statusFilter").addEventListener("change", renderRecords);

// Order management buttons
$("#recordsList").addEventListener("click", event => {
  const view = event.target.closest("[data-view]");
  const cancel = event.target.closest("[data-cancel]");
  const del = event.target.closest("[data-delete]");

  if (view) viewOrder(view.dataset.view);
  if (cancel) cancelOrder(cancel.dataset.cancel);
  if (del) deleteOrder(del.dataset.delete);
});

// Update order status
$("#recordsList").addEventListener("change", event => {
  const select = event.target.closest("[data-status]");

  if (select) {
    updateStatus(select.dataset.status, select.value);
  }
});

// Edit order
$("#editForm").addEventListener("submit", saveEdit);

// Close edit dialog
$("#dlgClose").addEventListener("click", () => {
  $("#detailsDialog").close();
});

// Load sample orders
$("#loadSample").addEventListener("click", loadSampleOrders);

/* ==========================================
   INITIALIZE SYSTEM
========================================== */

function initializeApp() {
  renderMenu();
  renderCart();
  renderRecords();
  updateDelivery();

  console.log("Kape Corner system initialized successfully!");
}

initializeApp();
photo-1461023058943-07fcbe16d735 

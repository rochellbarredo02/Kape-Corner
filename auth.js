"use strict";

const USERS_KEY = "kapeCorner.users.v1";
const SESSION_KEY = "kapeCorner.session.v1";

// Demo admin account
const ADMIN_EMAIL = "kapecorner@gmail.com";
const ADMIN_PASSWORD = "kapecorner123";

// GET REGISTERED USERS
function getUsers() {
  try {
    const users = JSON.parse(
      localStorage.getItem(USERS_KEY) || "[]"
    );

    return Array.isArray(users) ? users : [];
  } catch (error) {
    return [];
  }
}

// LOGIN FUNCTION
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("email")
      .value.trim().toLowerCase();

    const password = document.getElementById("password").value;
    const error = document.getElementById("loginError");

    error.textContent = "";

    // ADMIN LOGIN
    if (
      email === ADMIN_EMAIL &&
      password === ADMIN_PASSWORD
    ) {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        name: "Administrator",
        email: ADMIN_EMAIL,
        role: "admin"
      }));

      window.location.href = "index.html";
      return;
    }

    // CUSTOMER LOGIN
    const user = getUsers().find(account =>
      account.email === email &&
      account.password === password
    );

    if (!user) {
      error.textContent = "Incorrect email or password.";
      return;
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify({
      name: user.name,
      email: user.email,
      role: "customer"
    }));

    window.location.href = "index.html";
  });
}

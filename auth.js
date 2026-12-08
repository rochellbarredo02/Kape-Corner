"use strict";

const SESSION_KEY = "kapeCorner.session.v1";

const ADMIN_EMAIL = "admin@kapecorner.com";
const ADMIN_PASSWORD = "KapeCorner123";

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("email")
      .value.trim().toLowerCase();

    const password = document.getElementById("password").value;
    const error = document.getElementById("loginError");

    error.textContent = "";

    if (
      email === ADMIN_EMAIL &&
      password === ADMIN_PASSWORD
    ) {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        name: "Administrator",
        email: ADMIN_EMAIL,
        role: "admin"
      }));

      window.location.replace("index.html");
      return;
    }

    error.textContent = "Incorrect email or password.";
  });
}

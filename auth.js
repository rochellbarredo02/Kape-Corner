"use strict";

const USERS_KEY = "kapeCorner.users.v1";
const SESSION_KEY = "kapeCorner.session.v1";

function getUsers() {
  try {
    const users = JSON.parse(
      localStorage.getItem(USERS_KEY) || "[]"
    );

    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("email")
      .value.trim().toLowerCase();

    const password = document.getElementById("password").value;
    const error = document.getElementById("loginError");

    error.textContent = "";

    const user = getUsers().find(account =>
      String(account.email).toLowerCase() === email &&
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

    window.location.replace("index.html");
  });
}

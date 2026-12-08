const USERS_KEY = "kapeCorner.users.v1";
const SESSION_KEY = "kapeCorner.session.v1";

// Demo admin account
const ADMIN_EMAIL = "kapecorner@gmail.com";
const ADMIN_PASSWORD = "kapecorner123";

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const error = document.getElementById("loginError");

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        name: "Administrator",
        email: ADMIN_EMAIL,
        role: "admin"
      }));

      window.location.href = "admin.html";
      return;
    }

    const user = getUsers().find(account =>
      account.email === email && account.password === password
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

// REGISTER
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const error = document.getElementById("registerError");

    error.textContent = "";

    if (password !== confirmPassword) {
      error.textContent = "Passwords do not match.";
      return;
    }

    const users = getUsers();

    if (users.some(user => user.email === email) || email === ADMIN_EMAIL) {
      error.textContent = "Email is already registered.";
      return;
    }

    users.push({
      name,
      email,
      password,
      role: "customer"
    });

    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    alert("Account created successfully! You can now login.");
    window.location.href = "login.html";
  });
}

// Login Authentication demo.
// Accounts are saved in the browser's localStorage, so the full flow
// (sign up -> log in -> welcome screen -> log out) works without a server.
// Note: a real production app must hash passwords on a backend —
// never store plain passwords like this demo does.

const USERS_KEY = "oibsip_users";
const SESSION_KEY = "oibsip_session";

const authView = document.getElementById("authView");
const welcomeView = document.getElementById("welcomeView");
const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");
const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const nameField = document.getElementById("nameField");
const submitButton = document.getElementById("submitButton");
const message = document.getElementById("message");
const form = document.getElementById("authForm");

let mode = "login"; // "login" or "signup"

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = `message message--${type}`;
}

function setMode(nextMode) {
  mode = nextMode;
  const isLogin = mode === "login";
  loginTab.classList.toggle("tab--active", isLogin);
  signupTab.classList.toggle("tab--active", !isLogin);
  nameField.classList.toggle("field--hidden", isLogin);
  formTitle.textContent = isLogin ? "Welcome Back" : "Create Account";
  formSubtitle.textContent = isLogin
    ? "Log in to your account to continue."
    : "Sign up to create your free account.";
  submitButton.textContent = isLogin ? "Log In" : "Sign Up";
  showMessage("", "");
}

function showWelcome(user) {
  authView.classList.add("hidden");
  welcomeView.classList.remove("hidden");
  document.getElementById("welcomeTitle").textContent = `Welcome, ${user.name}!`;
  document.getElementById("avatar").textContent = user.name.charAt(0).toUpperCase();
}

function handleSignup(name, email, password) {
  const users = getUsers();
  if (users.some((user) => user.email === email)) {
    showMessage("An account with this email already exists. Please log in.", "error");
    return;
  }
  const newUser = { name, email, password };
  users.push(newUser);
  saveUsers(users);
  localStorage.setItem(SESSION_KEY, email);
  showWelcome(newUser);
}

function handleLogin(email, password) {
  const user = getUsers().find((u) => u.email === email);
  if (!user) {
    showMessage("No account found with this email. Please sign up first.", "error");
    return;
  }
  if (user.password !== password) {
    showMessage("Incorrect password. Please try again.", "error");
    return;
  }
  localStorage.setItem(SESSION_KEY, email);
  showWelcome(user);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;

  if (mode === "signup" && name.length < 3) {
    showMessage("Please enter your full name.", "error");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showMessage("Please enter a valid email address.", "error");
    return;
  }
  if (password.length < 6) {
    showMessage("Password must be at least 6 characters long.", "error");
    return;
  }

  if (mode === "signup") handleSignup(name, email, password);
  else handleLogin(email, password);
});

loginTab.addEventListener("click", () => setMode("login"));
signupTab.addEventListener("click", () => setMode("signup"));

document.getElementById("togglePassword").addEventListener("click", (event) => {
  const passwordInput = document.getElementById("password");
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  event.target.textContent = isHidden ? "Hide" : "Show";
});

document.getElementById("logoutButton").addEventListener("click", () => {
  localStorage.removeItem(SESSION_KEY);
  welcomeView.classList.add("hidden");
  authView.classList.remove("hidden");
  form.reset();
  setMode("login");
});

// Restore session on page load
const sessionEmail = localStorage.getItem(SESSION_KEY);
if (sessionEmail) {
  const user = getUsers().find((u) => u.email === sessionEmail);
  if (user) showWelcome(user);
}

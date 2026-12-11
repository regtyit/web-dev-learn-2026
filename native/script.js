"use strict";

const form = document.getElementById("login-form");
const loginInput = document.getElementById("login");
const passwordInput = document.getElementById("password");
const saveSessionInput = document.getElementById("save-session");
const messageEl = document.getElementById("message");

const SNOWFLAKE_IMAGE = "snowflake.png";
const SNOWFLAKE_COUNT = 30;

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const isPhone = (value) => /^\+?\d{10,15}$/.test(value.replace(/[\s()-]/g, ""));
const isValidLogin = (value) => isEmail(value) || isPhone(value);
const isValidPassword = (value) =>
  value.length >= 6 && value.length <= 20 && /\d/.test(value);
const maskPassword = (value) => "•".repeat(Math.min(value.length, 6));

function showMessage(text, type = "error") {
  messageEl.textContent = text;
  messageEl.className = `message message--${type}`;
}

function displaySavedCredentials(prefix = "", store = null) {
  const source = store ?? localStorage;
  const savedLogin = source.getItem("login");
  if (!savedLogin) return;
  const savedPassword = source.getItem("password") ?? "";
  loginInput.value = savedLogin;
  passwordInput.value = savedPassword;
  showMessage(
    `${prefix}Загружено: логин=${savedLogin}, пароль=${maskPassword(savedPassword)}`,
    "success"
  );
}

function addSnowflakes() {
  if (document.querySelector(".flake")) return;

  for (let count = 0; count < SNOWFLAKE_COUNT; count++) {
    const flake = document.createElement("img");
    flake.src = SNOWFLAKE_IMAGE;
    flake.className = "flake";
    flake.alt = "";
    flake.setAttribute("aria-hidden", "true");
    flake.style.left = `${Math.random() * 100}vw`;
    flake.style.top = `${-32 - Math.random() * 32}px`;
    flake.style.animationDuration = `${5 + Math.random() * 5}s`;
    document.body.appendChild(flake);
  }
}

function onSubmit(event) {
  if (saveSessionInput.checked) {
    const savedLogin = localStorage.getItem("login");
    const savedPassword = localStorage.getItem("password");
    if (savedLogin !== null) loginInput.value = savedLogin;
    if (savedPassword !== null) passwordInput.value = savedPassword;
  }

  const login = loginInput.value.trim();
  const password = passwordInput.value;
  const loginValid = isValidLogin(login);
  const passwordValid = isValidPassword(password);

  loginInput.setAttribute("aria-invalid", String(!loginValid));
  passwordInput.setAttribute("aria-invalid", String(!passwordValid));

  if (!loginValid) {
    event.preventDefault();
    return showMessage("Логин должен быть email или телефон");
  }
  if (!passwordValid) {
    event.preventDefault();
    return showMessage("Пароль: 6-20 символов, минимум 1 цифра");
  }

  if (saveSessionInput.checked) {
    localStorage.setItem("login", login);
    localStorage.setItem("password", password);
    displaySavedCredentials("Вход выполнен! Мяу 🐱. ", localStorage);
  } else {
    showMessage("Вход выполнен! Мяу 🐱", "success");
  }
}

const onSocialLogin = (provider) =>
  showMessage(`Вход через ${provider} (демо)`, "success");

form.addEventListener("submit", onSubmit);

document.querySelectorAll(".social .btn").forEach((button) => {
  button.addEventListener("click", () =>
    onSocialLogin(button.textContent?.replace("Войти через ", "").trim() || "соцсеть")
  );
});

document.querySelector(".header")?.addEventListener("click", addSnowflakes);

displaySavedCredentials();

import {
  isValidLogin,
  isValidPassword,
  maskPassword,
  readCredentials,
  saveCredentials,
  MESSAGES,
  type Credentials,
  type StorageReader,
} from "./logic";

const SNOWFLAKE_IMAGE = "snowflake.png";
const SNOWFLAKE_COUNT = 30;

function getElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Не найден обязательный элемент: ${selector}`);
  return element;
}

const form = getElement<HTMLFormElement>("#login-form");
const loginInput = getElement<HTMLInputElement>("#login");
const passwordInput = getElement<HTMLInputElement>("#password");
const saveSessionInput = getElement<HTMLInputElement>("#save-session");
const messageEl = getElement<HTMLElement>("#message");

function showMessage(message: string, ok = true): void {
  messageEl.textContent = message;
  messageEl.className = `message message--${ok ? "success" : "error"}`;
}

function addSnowflakes(): void {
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

function handleSubmit(event: Event): void {
  if (saveSessionInput.checked) {
    const savedLogin = localStorage.getItem("login");
    const savedPassword = localStorage.getItem("password");
    if (savedLogin !== null) loginInput.value = savedLogin;
    if (savedPassword !== null) passwordInput.value = savedPassword;
  }

  const credentials: Credentials = {
    login: loginInput.value.trim(),
    password: passwordInput.value,
  };
  const loginValid = isValidLogin(credentials.login);
  const passwordValid = isValidPassword(credentials.password);

  loginInput.setAttribute("aria-invalid", String(!loginValid));
  passwordInput.setAttribute("aria-invalid", String(!passwordValid));

  if (!loginValid) {
    event.preventDefault();
    showMessage(MESSAGES.invalidLogin, false);
    return;
  }
  if (!passwordValid) {
    event.preventDefault();
    showMessage(MESSAGES.invalidPassword, false);
    return;
  }

  if (saveSessionInput.checked) {
    saveCredentials(credentials, localStorage);
    displaySavedCredentials(`${MESSAGES.success}. `, localStorage);
  } else {
    showMessage(MESSAGES.success);
  }
}

function onSocialLogin(provider: string): void {
  showMessage(`Вход через ${provider} (демо)`);
}

function displaySavedCredentials(prefix = "", store: StorageReader | null = null): void {
  const saved = readCredentials(store ?? localStorage);
  if (!saved.login) return;

  loginInput.value = saved.login;
  passwordInput.value = saved.password ?? "";
  showMessage(
    `${prefix}Загружено: логин=${saved.login}, пароль=${maskPassword(saved.password ?? "")}`
  );
}

form.addEventListener("submit", handleSubmit);

document.querySelectorAll<HTMLButtonElement>(".social .btn").forEach((button) => {
  button.addEventListener("click", () =>
    onSocialLogin(button.textContent?.replace("Войти через ", "").trim() || "соцсеть")
  );
});

getElement(".header").addEventListener("click", addSnowflakes);

displaySavedCredentials();

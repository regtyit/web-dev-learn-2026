export type Login = string;
export type Password = string;

export interface Credentials {
  login: Login;
  password: Password;
}

export interface StorageReader {
  getItem(name: string): string | null;
}

export interface StorageWriter {
  setItem(name: string, value: string): void;
}

export interface PasswordPolicy {
  minLength: number;
  maxLength: number;
}

export const PASSWORD_POLICY: Readonly<PasswordPolicy> = {
  minLength: 6,
  maxLength: 20,
};

export const MESSAGES = {
  invalidLogin: "Логин должен быть email или телефон",
  invalidPassword: "Пароль: 6–20 символов, минимум 1 цифра",
  success: "Вход выполнен! Мяу 🐱",
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?\d{10,15}$/;

export function isValidLogin(login: Login): boolean {
  const normalized = login.replace(/[\s()-]/g, "");
  return EMAIL_RE.test(login) || PHONE_RE.test(normalized);
}

export function isValidPassword(password: Password): boolean {
  return (
    password.length >= PASSWORD_POLICY.minLength &&
    password.length <= PASSWORD_POLICY.maxLength &&
    /\d/.test(password)
  );
}

export function validate(credentials: Credentials): string[] {
  const errors: string[] = [];
  if (!isValidLogin(credentials.login)) {
    errors.push(MESSAGES.invalidLogin);
  }
  if (!isValidPassword(credentials.password)) {
    errors.push(MESSAGES.invalidPassword);
  }
  return errors;
}

export function saveCredentials(credentials: Credentials, store: StorageWriter): void {
  store.setItem("login", credentials.login);
  store.setItem("password", credentials.password);
}

export function readCredentials(store: StorageReader): Partial<Credentials> {
  const login = store.getItem("login");
  const password = store.getItem("password");
  const result: Partial<Credentials> = {};
  if (login) result.login = login;
  if (password) result.password = password;
  return result;
}

export function maskPassword(password: Password): string {
  if (!password) return "";
  return "•".repeat(Math.min(password.length, 6));
}

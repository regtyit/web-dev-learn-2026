import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AuthStatus = "idle" | "error" | "success";

export interface Credentials {
  login: string;
  password: string;
}

export interface AuthState extends Credentials {
  saveSession: boolean;
  savedLogin: string | null;
  savedPassword: string | null;
  status: AuthStatus;
  message: string;
  setLogin: (value: string) => void;
  setPassword: (value: string) => void;
  setSaveSession: (value: boolean) => void;
  submit: () => boolean;
  socialLogin: (provider: string) => void;
  loadSaved: () => void;
  reset: () => void;
}

export const MESSAGES = {
  invalidLogin: "Логин должен быть email или телефон",
  invalidPassword: "Пароль: 6-20 символов, минимум 1 цифра",
  success: "Вход выполнен! Мяу 🐱",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?\d{10,15}$/;

export function isValidLogin(login: string): boolean {
  const normalized = login.replace(/[\s()-]/g, "");
  return EMAIL_RE.test(login) || PHONE_RE.test(normalized);
}

export function isValidPassword(password: string): boolean {
  return password.length >= 6 && password.length <= 20 && /\d/.test(password);
}

const maskPassword = (value: string): string => "•".repeat(Math.min(value.length, 6));

function savedMessage(saved: Credentials, prefix = ""): string {
  return `${prefix}Загружено: логин=${saved.login}, пароль=${maskPassword(saved.password)}`;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      login: "",
      password: "",
      saveSession: false,
      savedLogin: null,
      savedPassword: null,
      status: "idle",
      message: "",

      setLogin: (login) => set({ login, status: "idle", message: "" }),
      setPassword: (password) => set({ password, status: "idle", message: "" }),
      setSaveSession: (saveSession) => set({ saveSession }),

      submit: () => {
        let login = get().login;
        let password = get().password;
        const checked = get().saveSession;

        if (checked) {
          const savedLogin = get().savedLogin;
          const savedPassword = get().savedPassword;
          if (savedLogin !== null) login = savedLogin;
          if (savedPassword !== null) password = savedPassword;
        }

        login = login.trim();

        if (!isValidLogin(login)) {
          set({ login, password, status: "error", message: MESSAGES.invalidLogin });
          return false;
        }
        if (!isValidPassword(password)) {
          set({ login, password, status: "error", message: MESSAGES.invalidPassword });
          return false;
        }

        if (checked) {
          const message = savedMessage({ login, password }, `${MESSAGES.success}. `);
          set({
            login,
            password,
            savedLogin: login,
            savedPassword: password,
            status: "success",
            message,
          });
        } else {
          set({ login, password, status: "success", message: MESSAGES.success });
        }

        return true;
      },

      socialLogin: (provider) =>
        set({ status: "success", message: `Вход через ${provider} (демо)` }),

      loadSaved: () => {
        const savedLogin = get().savedLogin;
        if (!savedLogin) return;
        const savedPassword = get().savedPassword || "";
        const saved = { login: savedLogin, password: savedPassword };
        set({
          login: savedLogin,
          password: savedPassword,
          status: "success",
          message: savedMessage(saved),
        });
      },

      reset: () =>
        set({
          login: "",
          password: "",
          saveSession: false,
          savedLogin: null,
          savedPassword: null,
          status: "idle",
          message: "",
        }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        saveSession: state.saveSession,
        savedLogin: state.savedLogin,
        savedPassword: state.savedPassword,
      }),
    }
  )
);

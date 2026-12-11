import { describe, expect, it } from "vitest";
import {
  isValidLogin,
  isValidPassword,
  maskPassword,
  readCredentials,
  saveCredentials,
  validate,
} from "../logic";

const credentials = { login: "ivan@example.com", password: "secret123" };

function createFakeStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe("validation", () => {
  it("accepts email or phone login", () => {
    expect(isValidLogin("ivan@example.com")).toBe(true);
    expect(isValidLogin("+7 (999) 000-00-00")).toBe(true);
    expect(isValidLogin("justtext")).toBe(false);
  });

  it("checks password length and digit", () => {
    expect(isValidPassword("secret123")).toBe(true);
    expect(isValidPassword("a1")).toBe(false);
    expect(isValidPassword("nopassword")).toBe(false);
    expect(isValidPassword(`a1${"x".repeat(30)}`)).toBe(false);
  });

  it("collects format errors only", () => {
    expect(validate(credentials)).toEqual([]);
    expect(validate({ login: "x", password: "short" })).toHaveLength(2);
  });
});

describe("storage", () => {
  it("saves, reads and masks login-password pair", () => {
    const store = createFakeStore();
    saveCredentials(credentials, store);
    expect(readCredentials(store)).toEqual(credentials);
    expect(maskPassword(credentials.password)).toBe("••••••");
    expect(maskPassword("")).toBe("");
  });

  it("returns no fields for empty storage", () => {
    expect(readCredentials(createFakeStore())).toEqual({});
  });
});

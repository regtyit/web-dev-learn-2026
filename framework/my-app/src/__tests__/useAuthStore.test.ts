import { beforeEach, describe, expect, it } from "vitest";
import { MESSAGES, useAuthStore } from "../store/useAuthStore";

const store = () => useAuthStore.getState();
const credentials = { login: "ivan@example.com", password: "secret123" };

beforeEach(() => {
  store().reset();
});

function fillCredentials(login = credentials.login, password = credentials.password): void {
  store().setLogin(login);
  store().setPassword(password);
}

describe("submit", () => {
  it("accepts any correctly formatted credentials", () => {
    fillCredentials(credentials.login, "wrong1");
    expect(store().submit()).toBe(true);
    expect(store().status).toBe("success");
    expect(store().message).toContain(MESSAGES.success);
    expect(store().message).not.toContain("Неверный логин или пароль");
  });

  it("still rejects invalid login and password format", () => {
    store().setLogin("x");
    expect(store().submit()).toBe(false);
    expect(store().message).toBe(MESSAGES.invalidLogin);

    store().setLogin(credentials.login);
    store().setPassword("short");
    expect(store().submit()).toBe(false);
    expect(store().message).toBe(MESSAGES.invalidPassword);
  });
});

describe("checked persistence + restoration", () => {
  it("checked reads and saves Zustand saved fields", () => {
    useAuthStore.setState({ savedLogin: "saved@example.com", savedPassword: "saved123" });
    fillCredentials("other@example.com", "other123");
    store().setSaveSession(true);
    store().submit();

    expect(store()).toMatchObject({ login: "saved@example.com", password: "saved123" });
    expect(store().savedLogin).toBe("saved@example.com");
    expect(store().savedPassword).toBe("saved123");
  });

  it("checked saves currently entered data when saved fields are empty", () => {
    fillCredentials();
    store().setSaveSession(true);
    store().submit();
    expect(store().savedLogin).toBe(credentials.login);
    expect(store().savedPassword).toBe(credentials.password);
  });

  it("checked restores only saved fields that exist", () => {
    useAuthStore.setState({ savedLogin: "saved@example.com", savedPassword: null });
    fillCredentials("other@example.com", "other123");
    store().setSaveSession(true);
    store().submit();
    expect(store()).toMatchObject({ login: "saved@example.com", password: "other123" });
    expect(store().savedPassword).toBe("other123");
  });

  it("unchecked leaves current fields and saved fields unchanged", () => {
    useAuthStore.setState({ savedLogin: "saved@example.com", savedPassword: "saved123" });
    fillCredentials("other@example.com", "other123");
    store().submit();

    expect(store()).toMatchObject({ login: "other@example.com", password: "other123" });
    expect(store().savedLogin).toBe("saved@example.com");
    expect(store().savedPassword).toBe("saved123");
  });
});

describe("loadSaved", () => {
  it("restores login + password from Zustand with masked output", () => {
    useAuthStore.setState({ savedLogin: credentials.login, savedPassword: credentials.password });
    store().loadSaved();
    expect(store()).toMatchObject(credentials);
    expect(store().message).toContain("••••••");
    expect(store().message).not.toContain(credentials.password);
  });

  it("does not clear current inputs when saved fields are empty", () => {
    fillCredentials("keep@example.com", "keep123");
    store().loadSaved();
    expect(store()).toMatchObject({ login: "keep@example.com", password: "keep123" });
  });

  it("restores an empty saved password but requires saved login", () => {
    useAuthStore.setState({ savedLogin: credentials.login, savedPassword: "" });
    store().setPassword("old");
    store().loadSaved();
    expect(store()).toMatchObject({ login: credentials.login, password: "" });
  });
});

describe("other actions", () => {
  it("handles social login", () => {
    store().socialLogin("Макс");
    expect(store()).toMatchObject({ status: "success" });
    expect(store().message).toContain("Макс");
  });

  it("reset clears form and status", () => {
    fillCredentials();
    store().setSaveSession(true);
    store().submit();
    store().reset();
    expect(store()).toMatchObject({
      login: "",
      password: "",
      saveSession: false,
      savedLogin: null,
      savedPassword: null,
      status: "idle",
      message: "",
    });
  });
});

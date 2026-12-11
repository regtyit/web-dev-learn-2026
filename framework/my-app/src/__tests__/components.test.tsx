import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { Input } from "../components/Input";
import { LoginForm } from "../components/LoginForm";
import { Message } from "../components/Message";
import { SocialButton } from "../components/SocialButtons";
import { useAuthStore } from "../store/useAuthStore";

beforeEach(() => {
  useAuthStore.getState().reset();
});

function submit(): HTMLButtonElement {
  return screen.getByRole("button", { name: /^Войти$/ });
}

function clickSubmit(): void {
  const button = submit();
  const form = button.closest("form");
  if (form) fireEvent.submit(form);
}

function fillCredentials(login: string, password: string): void {
  fireEvent.change(screen.getByLabelText("Введите логин"), { target: { value: login } });
  fireEvent.change(screen.getByLabelText("Введите пароль"), { target: { value: password } });
}

describe("LoginForm", () => {
  it("renders all fields and buttons", () => {
    render(<LoginForm />);
    expect(screen.getByLabelText("Введите логин")).toBeInTheDocument();
    expect(screen.getByLabelText("Введите пароль")).toBeInTheDocument();
    expect(screen.getByLabelText("Сохранить сессию")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Войти через Макс" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Войти через ЛК ВШЭ" })).toBeInTheDocument();
    expect(submit()).toBeInTheDocument();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("restores checked session after reload", async () => {
    const firstRender = render(<LoginForm />);
    fireEvent.click(screen.getByLabelText("Сохранить сессию"));
    fillCredentials("ivan@example.com", "secret123");
    clickSubmit();

    const persisted = localStorage.getItem("auth-storage");
    expect(persisted).not.toBeNull();
    firstRender.unmount();

    useAuthStore.setState({
      login: "",
      password: "",
      saveSession: false,
      savedLogin: null,
      savedPassword: null,
      status: "idle",
      message: "",
    });
    localStorage.setItem("auth-storage", persisted ?? "");
    await useAuthStore.persist.rehydrate();

    render(<LoginForm />);
    expect(screen.getByLabelText("Введите логин")).toHaveValue("ivan@example.com");
    expect(screen.getByLabelText("Введите пароль")).toHaveValue("secret123");
    expect(screen.getByLabelText("Сохранить сессию")).toBeChecked();
  });

  it("restores login and password from Zustand", () => {
    useAuthStore.setState({ savedLogin: "ivan@example.com", savedPassword: "secret123" });
    render(<LoginForm />);
    expect(screen.getByLabelText("Введите логин")).toHaveValue("ivan@example.com");
    expect(screen.getByLabelText("Введите пароль")).toHaveValue("secret123");
    expect(screen.getByRole("alert")).toHaveTextContent("••••••");
    expect(screen.getByRole("alert")).not.toHaveTextContent("secret123");
  });

  it("shows format errors but accepts any correctly formatted credentials", () => {
    render(<LoginForm />);
    fillCredentials("x", "short");
    clickSubmit();
    expect(screen.getByRole("alert")).not.toBeEmptyDOMElement();

    fillCredentials("ivan@example.com", "wrong1");
    clickSubmit();
    expect(screen.getByRole("alert")).toHaveTextContent("Вход выполнен");
    expect(screen.getByRole("alert")).not.toHaveTextContent("Неверный логин или пароль");
  });

  it("handles social login", () => {
    render(<LoginForm />);
    fireEvent.click(screen.getByRole("button", { name: "Войти через Макс" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Вход через Макс (демо)");
  });
});

describe("reusable components", () => {
  it("Input connects label, value and onChange", () => {
    const onChange = vi.fn();
    render(<Input id="email" label="Логин" value="a@b.com" onChange={onChange} />);
    const input = screen.getByLabelText("Логин");
    expect(input).toHaveValue("a@b.com");
    fireEvent.change(input, { target: { value: "c@d.com" } });
    expect(onChange).toHaveBeenCalledWith("c@d.com");
  });

  it("Message renders conditional content and status", () => {
    const { rerender } = render(<Message text="Готово" status="success" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Готово");
    expect(screen.getByRole("alert")).toHaveClass("message--success");
    rerender(<Message text="Готово" status="idle" />);
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
  });

  it("Header starts many random infinite snowflakes on click", () => {
    render(<Header>Заголовок</Header>);
    const header = screen.getByRole("banner");
    fireEvent.click(header);
    fireEvent.click(header);
    const flakes = header.querySelectorAll<HTMLImageElement>("img.flake");
    expect(flakes).toHaveLength(30);
    expect(flakes[0]).toHaveAttribute("src", "snowflake.png");
    expect(flakes[0]).toHaveAttribute("alt", "");
    expect(flakes[0]).toHaveAttribute("aria-hidden", "true");
    const left = Number((flakes[0]?.style.left ?? "").replace("vw", ""));
    const duration = Number((flakes[0]?.style.animationDuration ?? "").replace("s", ""));
    expect(left).toBeGreaterThanOrEqual(0);
    expect(left).toBeLessThanOrEqual(100);
    expect(flakes[0]?.style.left).not.toBe(flakes[1]?.style.left);
    expect(flakes[0]?.style.animationDuration).not.toBe(flakes[1]?.style.animationDuration);
    expect(flakes[0]?.style.top).not.toBe(flakes[1]?.style.top);
    expect(duration).toBeGreaterThanOrEqual(5);
    expect(duration).toBeLessThanOrEqual(10);
  });

  it("Header, Footer and SocialButton work", () => {
    const onClick = vi.fn();
    render(
      <>
        <Header>Заголовок</Header>
        <Footer>Подвал</Footer>
        <SocialButton id="btn-max" provider="Макс" onClick={onClick} />
      </>
    );
    expect(screen.getByRole("banner")).toHaveTextContent("Заголовок");
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Подвал");
    fireEvent.click(screen.getByRole("button", { name: "Войти через Макс" }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

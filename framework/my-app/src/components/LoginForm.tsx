import { useEffect, type FormEvent } from "react";
import { MESSAGES, useAuthStore } from "../store/useAuthStore";
import { Input } from "./Input";
import { Message } from "./Message";
import { SocialButton } from "./SocialButtons";

export const LoginForm = () => {
  const {
    login,
    password,
    saveSession,
    status,
    message,
    setLogin,
    setPassword,
    setSaveSession,
    submit,
    socialLogin,
    loadSaved,
  } = useAuthStore();

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const loginInvalid = status === "error" && message === MESSAGES.invalidLogin;
  const passwordInvalid = status === "error" && message === MESSAGES.invalidPassword;

  const handleSubmit = (event: FormEvent) => {
    if (!submit()) event.preventDefault();
  };

  return (
    <form
      className="card outline"
      id="login-form"
      name="login-form"
      noValidate
      onSubmit={handleSubmit}
    >
      <h2 className="card_header">Sign in</h2>

      <div className="social">
        <SocialButton id="btn-max" provider="Макс" onClick={() => socialLogin("Макс")} />
        <SocialButton id="btn-hse" provider="ЛК ВШЭ" onClick={() => socialLogin("ЛК ВШЭ")} />
      </div>

      <h4>Использовать пароль</h4>

      <Input
        id="login"
        label="Введите логин"
        type="email"
        value={login}
        onChange={setLogin}
        autoComplete="username"
        aria-describedby="message"
        invalid={loginInvalid}
        required
      />

      <Input
        id="password"
        label="Введите пароль"
        type="password"
        value={password}
        onChange={setPassword}
        autoComplete="current-password"
        aria-describedby="message"
        invalid={passwordInvalid}
        required
      />

      <div className="container">
        <label className="mr-16" htmlFor="save-session">
          Сохранить сессию
        </label>
        <input
          type="checkbox"
          id="save-session"
          name="save-session"
          checked={saveSession}
          onChange={(event) => setSaveSession(event.target.checked)}
        />
      </div>

      <Message text={message} status={status} />

      <button type="submit" className="btn" id="submit-btn">
        Войти
      </button>
    </form>
  );
};

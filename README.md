# Интерактивная форма авторизации

Три независимые реализации одной формы:

- `native/` — HTML + CSS + JS.
- `infra/` — TypeScript + Vite + ESLint + Prettier + Vitest + strict `tsconfig`.
- `framework/my-app/` — React + TypeScript + Vite + Zustand + Vitest + Testing Library.

Только требуемый функционал. Unix-системы; подойдёт git bash / MINGW64. Этапы не являются зависимостями друг друга.

## Запуск

### Native

```bash
cd native
python3 -m http.server 5500
```

### With infrastructure

```bash
cd infra
nvm install
nvm use
corepack enable
yarn install --frozen-lockfile
yarn serve
```

```bash
yarn typecheck   # tsc --noEmit
yarn lint
yarn lint:fix
yarn format
yarn format:fix
yarn test
yarn build       # tsc --noEmit && vite build
```

### React

```bash
cd framework/my-app
nvm install
nvm use
corepack enable
yarn install --frozen-lockfile
yarn serve
```

```bash
yarn typecheck   # tsc -b
yarn lint
yarn lint:fix
yarn format
yarn format:fix
yarn test
yarn build       # tsc -b && vite build
```

Везде <http://localhost:5173>; native — <http://localhost:5500>. `serve`, `build`, `typecheck`, `lint`, `lint:fix`, `format`, `format:fix`, `test`.

## Форма

«Шапка»: логотип `kot.jpg` + `meow-kotik.su login`. «Подвал»: `meow-kotik.su — все права защищены котиками`.

Кнопки: «Войти», «Войти через Макс», «Войти через ЛК ВШЭ». Поля: логин, пароль. Checkbox `save-session` «Сохранить сессию». Соцсети — демо.

**Validation.** Проверка правильной захардкоженной комбинации удалена. Любые логин-пароль, прошедшие **формат**, принимаются. Логин email `^[^\s@]+@[^\s@]+\.[^\s@]+$` или телефон `^\+?\d{10,15}$`, 10–15 цифр, разрешены `+`, пробелы, `()`, `-`. Логин `trim()`. Пароль 6–20 символов, минимум одна цифра, не обрезается. Порядок: логин → пароль.

**Submit + reload.** `event.preventDefault()` вызывается только при ошибке формата. Корректный ввод не блокируется; форма перезагружает текущую страницу / отправляется натурально, URL получает query params. Никакого `<a href>`, `form.action`, `window.location` не добавлено.

**Messages.** `Логин должен быть email`; `Пароль: 6–20 символов, минимум 1 цифра`; `Вход выполнен! Мяу 🐱`; `Вход через … (демо)`. На успехе и загрузке есть логин + `maskPassword`, не открытый пароль. `#message`, `role="alert"`.

## Ответы `❓`

### Accessibility

- Семантика `header`, `main`, `form`, `footer`, `label`, `button`, `input`, `img`. `h2`, `h4`. `label for/htmlFor` ↔ `id`; `name`, `type`, `required`. `autocomplete="username"`, `autocomplete="current-password"`. Checkbox подписана; кнопки `type`.
- `<html lang="ru">`, `title`, `viewport`, `alt`. `#message`, `role="alert"`, `aria-live="polite"`, `aria-invalid`, `aria-describedby`. Ошибки не передаются только цветом.
- Нативные контролы сохранены: Tab, Enter/Space, keyboard. `:focus`, `:focus-visible`, контрастный `outline`. Масштабирование не отключено. `novalidate` не отключает JS-проверку и атрибуты.

### Layout

**Flex**, не блочная вёрстка и не Grid: задача одномерная. `body` `display:flex; flex-direction:column`; `main { flex:1; }`. Форма `display:flex; flex-direction:column; gap`. Строки «метка + контрол» горизонтальные. Две соцсети `flex`. `align-items`, `justify-content`. Центрирование + свободное место; Grid без двумерной сетки не нужен. `*`, `*::before`, `*::after` `box-sizing:border-box`.

### CSS

**Reset + styles.** Не используются нестилизованные native elements. `body`, `h1`–`h6`, `p`, `span`, `label`, `button`, `input`, `select`, `textarea`, `img`, `a`. `margin`, `padding`, `font`, `color`, `background`, `border`, `border-radius`, `box-shadow`, `outline`, `cursor`. Card, fields, checkbox, buttons, message, header/footer. Checkbox `accent-color`, `:checked`. `accent-color` не отменяет `:checked`.

**Transitions.** Поля `border-color`, `box-shadow`, `transform`. Кнопки `transform`, `background-color`, `opacity`, `filter`. `:hover`, `:focus`, `:active`, `:checked`, `:disabled`, `:invalid`, `aria-invalid="true"`.

**Keyframes.** `windowIn`, `popIn`, `fall`. Появление карточки, сообщения; `.flake`. Клик по `.header` запускает `SNOWFLAKE_COUNT` (30) бесконечных image-snowflakes. Случайные `left`, `top`, `animationDuration`; сверху; `opacity` медленно `1 → 0`. `SNOWFLAKE_IMAGE` = `snowflake.png`. `body { margin: 0; }`.

**Selectors.** Тег; class `.card`, `.btn`, `.container`, `.message`, `.social`, `.header`, `.footer`, `.mr-16`, `.card_header`, `.logo`, `.page`; attribute `input[type="email"]`, `input[type="password"]`, `input[type="checkbox"]`, `[aria-invalid="true"]`; `id` `#login-form`, `#login`, `#password`, `#save-session`, `#message`, `#submit-btn`, `#btn-max`, `#btn-hse`, `#root`; `*`. Псевдоселекторы `:hover`, `:focus`, `:focus-visible`, `:active`, `:checked`, `:disabled`, `:invalid`.

**Breakpoints.** Mobile-first. `max-width:480px`; `min-width:481px` + `max-width:1023px`; `min-width:1024px`. 480px — узкий телефон; 481–1023 — планшет; 1024px — ноутбук. Карточка `max-width` 440px / 460px; `padding`. 480 и 1024 выбраны как моменты изменения; 768 не нужен.

### JS functions + events

**Events.** `submit`, `click`, `change`. `event.preventDefault()`, `value`, `checked`, `event.target`. React `onSubmit`, `onClick`, `onChange`, `FormEvent`. `addEventListener`. `submit`, `setLogin`, `setPassword`, `setSaveSession`, `socialLogin`, `loadSaved`, `reset`.

**Named.** `onSubmit` / `handleSubmit`, `showMessage`, `isValidLogin`, `isValidPassword`, `validate`, `saveCredentials`, `readCredentials`, `maskPassword`, `onSocialLogin`. Лучше stack traces, debugging, reuse, testing.

**Arrow.** `(value) =>`, `(event) =>`, `() =>`, `.forEach`, `maskPassword`, short React callbacks. Короче для маленьких операций; lexical `this`. Основные handlers named; маленькие callbacks arrow. Не конструкторы; `this` нельзя rebind.

### Storage

**Native + infrastructure.** `localStorage`, keys `login`, `password`. No session storage. Checked = restore found `login`, `password`, then save submitted data; checked = persist + readback, unchecked = leave current + no write. On page load `displaySavedCredentials` / `loadSaved`.

**Framework.** No direct `localStorage`. Zustand `persist`, key `auth-storage`, stores `saveSession`, `savedLogin`, `savedPassword`. Checked reads/writes `savedLogin`, `savedPassword`; unchecked leaves saved + current fields unchanged. On reload rehydration + `loadSaved`.

**All.** Saved login/password are independently restored if present; nothing is cleared when saved data is missing. Saved readback uses `maskPassword`, not open password in `#message`. Checked reads saved data before format checks; format checks still run.

Password in Web Storage or Zustand memory doesn’t protect against XSS / client-side access. Production should use backend session/token, `HttpOnly`, `Secure`, `SameSite`, CSRF, CSP, XSS, HTTPS, revocation; backend hashes passwords.

### Package manager + Node

**Yarn Classic.** `yarn init`, `yarn install`, `yarn install --frozen-lockfile`, `yarn add`, `yarn add -D`, `yarn test`, `yarn build`. `yarn.lock`, `node_modules`. `packageManager` = `yarn@1.22.22`. `engines.node` = `>=24`; `engines.yarn` = `1.22.22`. No npm/pnpm.

**Node.js 24 LTS.** `.nvmrc` = `v24`. `nvm`. `.nvmrc` в `infra`, `framework`, `framework/my-app`. Альтернативы `volta`, `fnm`, `mise`.

### TypeScript

`strict`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`. `verbatimModuleSyntax`, `isolatedModules`, `moduleResolution: bundler`, `module: esnext`, `noEmit`, `target`, `lib DOM`, `jsx react-jsx`. Framework project references `tsconfig.app.json`, `tsconfig.node.json`.

No `any`. `Credentials`, `Login`, `Password`, `AuthResult`, `AuthStatus`, `StorageReader`, `StorageWriter`, `PasswordPolicy`, `MessageStatus`, `AuthState`. `Partial`, `Readonly`, `unknown`, `string | null`.

### Bundler

**Vite** + `@vitejs/plugin-react`. ESM, HMR, TS/JSX/CSS/assets. `@vitejs/plugin-react`, `@vitejs/plugin-react-swc`. No CRA.

### Lint + format

**ESLint flat config + typescript-eslint**; recommended JS/TS. Framework `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`. `dist`, `node_modules`. **Prettier**: `printWidth:100`, `singleQuote:false`, `semi:true`, `trailingComma:"es5"`.

### Tests

**Vitest**. `describe`, `it`, `expect`, `vi`, `beforeEach`, `afterEach`. Infra pure tests. Framework **Testing Library + jsdom + jest-dom**: `render`, `screen`, `fireEvent`, `waitFor`, `cleanup`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom`. Matchers `toBeInTheDocument`, `toHaveTextContent`, `toHaveAttribute`, `toHaveClass`.

Coverage `LoginForm`, `Input`, `Message`, `SocialButton`, `Header`, `Footer`, validation, events, correct/incorrect, checkbox, session/local, readback/masked, social. Reusable components. No Enzyme.

### React + state

React **19.3.1**. **Zustand** `create<AuthState>`, `useAuthStore`. Local `useState` would suffice for one field; shared form + persistence + social + tests justify small store. No Redux, Redux Toolkit, Jotai, Recoil, MobX, XState. No router or extra pages.

**GitHub.** Public repo; README + instructions + `❓`; `.gitignore`; `.nvmrc`; lockfiles; secrets/`.env` excluded.

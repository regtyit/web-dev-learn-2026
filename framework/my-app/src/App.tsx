import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { LoginForm } from "./components/LoginForm";

export const App = () => (
  <>
    <Header>
      <img src="/kot.jpg" className="logo mr-16" alt="Логотип meow-kotik.su" />
      <span>meow-kotik.su login</span>
    </Header>

    <main className="main">
      <LoginForm />
    </main>

    <Footer>meow-kotik.su — все права защищены котиками</Footer>
  </>
);

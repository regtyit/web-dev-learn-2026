import type { ReactNode } from "react";

export const Footer = ({ children }: { children?: ReactNode }) => (
  <footer className="footer">{children}</footer>
);

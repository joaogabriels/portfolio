import type { Metadata } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";

import { Intro } from "@/components/ascii/intro";

import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "João Evangelista - Portfolio",
  description: "Desenvolvedor de software",
};

// Antes da pintura: liga o layout preso à rolagem e decide se há abertura; qualquer entrada a encerra, mesmo antes da hidratação.
const headScript = `try {
  document.documentElement.classList.add("motion");
  if (location.pathname === "/" && !location.hash && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let seen;
    try {
      seen = sessionStorage.getItem("intro-seen");
      sessionStorage.setItem("intro-seen", "1");
    } catch {}
    if (!seen) {
      const root = document.documentElement;
      root.classList.add("intro");
      for (const type of ["keydown", "pointerdown", "wheel", "touchmove", "scroll"]) {
        addEventListener(type, () => root.classList.remove("intro"), { capture: true, once: true, passive: true });
      }
    }
  }
} catch {}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${archivo.variable} ${jetBrainsMono.variable} motion-safe:scroll-smooth`}
      data-scroll-behavior="smooth"
      // O script abaixo acrescenta classes antes de o React hidratar.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body className="font-sans">
        {children}
        <Intro />
      </body>
    </html>
  );
}

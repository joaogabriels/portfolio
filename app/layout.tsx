import type { Metadata } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";

import { Intro } from "@/components/ascii/intro";
import { site } from "@/content/site";

import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

// Sem título aqui: o Next copia o título e a descrição de cada página para openGraph.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: `${site.name} - ${site.role}`,
  description: `${site.role} em ${site.base}. ${site.summary}`,
  openGraph: { type: "website", locale: "pt_BR", siteName: site.name },
  twitter: { card: "summary_large_image" },
};

// Antes da pintura: liga o layout preso à rolagem, marca a carga direta de um projeto (a capa entra desenhando-se) e decide se há abertura; qualquer entrada a encerra, mesmo antes da hidratação.
const headScript = `try {
  document.documentElement.classList.add("motion");
  if (location.pathname.startsWith("/projetos/")) document.documentElement.classList.add("draw");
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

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
  title: `${site.name} - ${site.title}`,
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  openGraph: { type: "website", locale: "pt_BR", siteName: site.name },
  twitter: { card: "summary_large_image" },
};

// Antes da pintura: liga o layout preso à rolagem, marca a carga direta de um projeto (a capa entra desenhando-se) e decide se há abertura; tecla, clique de mouse ou rolagem a encerram, mesmo antes da hidratação.
const headScript = `try {
  document.documentElement.classList.add("motion");
  if (location.pathname.startsWith("/projetos/")) document.documentElement.classList.add("draw");
  if (location.pathname === "/" && !location.hash && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const root = document.documentElement;
    root.classList.add("intro");
    const end = () => root.classList.remove("intro");
    for (const type of ["keydown", "wheel", "touchmove", "scroll"]) addEventListener(type, end, { capture: true, once: true, passive: true });
    // No celular, encostar na tela não encerra a abertura; só rolar.
    addEventListener("pointerdown", (event) => event.pointerType === "touch" || end(), { capture: true, passive: true });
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

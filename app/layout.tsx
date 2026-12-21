import type { Metadata } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";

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
    >
      <body className="font-sans">{children}</body>
    </html>
  );
}

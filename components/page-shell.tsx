import { ViewTransition } from "react";

import { Footer } from "@/components/sections/footer";
import { Header } from "@/components/sections/header";

export function PageShell({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="relative min-h-screen overflow-clip">
      <div aria-hidden="true" className="atmosphere" />
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20 focus:rounded-lg focus:bg-white focus:px-5 focus:py-3 focus:font-medium"
      >
        Pular para o conteúdo
      </a>
      <Header />
      {/* Entre páginas o conteúdo se funde; capa e título do projeto viajam (ver app/globals.css). */}
      <ViewTransition>
        <main id="conteudo">{children}</main>
      </ViewTransition>
      <Footer />
    </div>
  );
}

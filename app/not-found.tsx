import type { Metadata } from "next";
import Link from "next/link";

import { PageShell } from "@/components/page-shell";
import { Contact } from "@/components/sections/contact";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";

export const metadata: Metadata = { title: `Página não encontrada - ${site.name}` };

export default function NotFound() {
  return (
    <PageShell>
      <div className="relative z-[1] mx-auto flex max-w-[1200px] flex-col items-start gap-6 px-10 pt-16 max-sm:px-5">
        <h1 className="text-display font-medium">
          Página não encontrada
        </h1>
        <p className="text-xl leading-8 text-soft">O endereço mudou ou não existe.</p>
        <Button asChild>
          <Link href="/">Voltar ao início</Link>
        </Button>
      </div>
      {/* Destino de "Vamos conversar" no cabeçalho e no rodapé. */}
      <Contact />
    </PageShell>
  );
}

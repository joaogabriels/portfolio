import { ArrowUpRight } from "lucide-react";

import { Booking } from "@/components/booking";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";

// Só os dígitos, com DDI. Fica fora do repositório (docs/setup.md); sem a variável, o botão não aparece.
const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP?.replace(/\D/g, "");
const hello = encodeURIComponent("Oi, João. Vi seu portfólio e queria conversar sobre um projeto.");

export function Contact() {
  return (
    <section id="contato" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-40 pb-24 max-sm:px-5 max-sm:pt-28 max-sm:pb-20">
      {/* Como em recomendações: o título à esquerda e, à direita, a agenda e os outros contatos. */}
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-title font-medium lg:sticky lg:top-24 lg:self-start">
          Tem um <span className="text-deep">projeto</span> em mente?
        </h2>
        <div data-reveal className="flex flex-col">
          <p className="max-w-[560px] text-xl leading-8 text-soft">
            Sugere um dia e um horário pra gente conversar 30 minutos por vídeo. Eu confirmo por e-mail em até um dia útil.
          </p>
          <div className="mt-10">
            <Booking />
          </div>
          <p className="mt-12 max-w-[560px] text-lg leading-7 wrap-anywhere text-soft">
            Prefere algo mais rápido? Pode mandar a ideia ainda crua pro {site.email}.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {/* O único botão com atração pelo cursor (components/scroll-motion.tsx). */}
            <Button asChild data-magnetic>
              <a href={`mailto:${site.email}`}>
                Mandar e-mail
                <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
            {whatsapp && (
              <Button asChild variant="outline">
                <a href={`https://wa.me/${whatsapp}?text=${hello}`} target="_blank" rel="noopener">
                  WhatsApp
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

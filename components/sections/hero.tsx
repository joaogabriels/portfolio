import { ArrowRight } from "lucide-react";

import { AsciiCanvas } from "@/components/ascii/ascii-canvas";
import { MotionToggle } from "@/components/ascii/motion-toggle";
import { Mark } from "@/components/mark";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";

export function Hero() {
  return (
    <section id="inicio" data-hero className="relative z-[1] cine:h-[240vh]">
      <div className="flex flex-col items-center px-10 pt-[72px] text-center max-sm:px-5 cine:sticky cine:top-0 cine:h-screen">
        <div data-hero-text className="relative z-10 flex flex-col items-center">
          <h1 className="max-w-[1000px] text-[clamp(52px,7.4vw,112px)] leading-none font-medium tracking-[-0.05em]">
            Olá, eu sou <Mark className="mark-sweep">{site.name}</Mark>.
          </h1>
          <p className="mt-8 max-w-[560px] text-[19px] leading-[30px] text-soft">
            {site.role} em Belo Horizonte. Role a página para conhecer a história e as provas.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <a href="#trajetoria">
                Conhecer minha trajetória
                <ArrowRight aria-hidden="true" />
              </a>
            </Button>
            <Button asChild variant="ghost">
              <a href="#projetos">Ver projetos</a>
            </Button>
          </div>
        </div>
        <div data-ascii="sphere" data-ascii-id="hero" className="relative mt-2 h-[640px] w-full max-w-[900px] max-sm:h-[360px] cine:h-auto cine:min-h-0 cine:flex-[1_1_0]">
          <AsciiCanvas
            piece="sphere"
            labels={site.areas}
            label="Esfera low poly desenhada em caracteres ASCII; ao rolar, ela se abre em facetas e revela o resto da página"
          />
          <MotionToggle className="absolute right-0 bottom-0" />
        </div>
      </div>
    </section>
  );
}

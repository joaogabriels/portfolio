import { AsciiCanvas } from "@/components/ascii/ascii-canvas";
import { HeroLight } from "@/components/hero-light";
import { RoleRotator } from "@/components/role-rotator";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section id="inicio" data-hero className="relative z-[1] overflow-x-clip min-[861px]:-mt-24 cine:h-[240vh]">
      {/* Em tela larga ocupa a primeira tela inteira, sob o cabeçalho (h-24); 35rem é meia largura do conteúdo das outras seções. */}
      <div className="min-[861px]:grid min-[861px]:h-screen min-[861px]:grid-cols-[7fr_9fr] min-[861px]:pt-24 min-[861px]:pl-[max(2.5rem,calc(50%-35rem))] cine:sticky cine:top-0 cine:overflow-clip">
        <div data-hero-text className="relative z-10 flex flex-col items-start justify-center px-10 pt-10 max-sm:px-5 min-[861px]:p-0 min-[861px]:pb-24">
          <RoleRotator roles={site.roles} />
          <h1 className="mt-3 text-[clamp(52px,6vw,88px)] leading-[0.98] font-medium tracking-[-0.045em]">{site.name}</h1>
          <p className="mt-6 max-w-[480px] text-xl leading-8 text-soft">
            Faço sistemas sob medida, apps, integrações e agentes de IA, do começo até entrar no ar.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild className="group">
              <a href="#contato">
                Vamos conversar
                <ArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href="#projetos">Ver projetos</a>
            </Button>
          </div>
        </div>
        <div data-ascii="sphere" className="relative h-90 min-[861px]:h-auto min-[861px]:min-h-0">
          <HeroLight />
          <AsciiCanvas
            piece="sphere"
            labels={[...site.orbit, ...site.orbitEgg]}
            label="Esfera low poly em 3D desenhada em caracteres ASCII; ao rolar, ela se abre em facetas e revela o resto da página"
          />
        </div>
      </div>
    </section>
  );
}

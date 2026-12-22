import { ArrowUpRight } from "lucide-react";

import { Mark } from "@/components/mark";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";

export function Contact({ label = "04 — CONTATO" }: Readonly<{ label?: string }>) {
  return (
    <section id="contato" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-[200px] pb-40 max-sm:px-5">
      <div data-reveal className="flex flex-col items-center gap-8 text-center">
        <p className="text-[13px] font-bold tracking-[0.12em] text-deep">{label}</p>
        <h2 className="max-w-[900px] text-[clamp(48px,6.4vw,96px)] leading-none font-medium tracking-[-0.05em]">
          Tem um <Mark className="mark-reveal">projeto</Mark> em mente?
        </h2>
        <p className="max-w-[520px] text-[19px] leading-[30px] wrap-anywhere text-soft">
          Pode mandar a ideia ainda crua. Respondo pelo {site.email}.
        </p>
        <Button asChild className="mt-2 [&_svg]:size-[18px]">
          <a href={`mailto:${site.email}`}>
            Vamos conversar
            <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
      </div>
    </section>
  );
}

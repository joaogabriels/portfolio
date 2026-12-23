import { SwipeHint } from "@/components/swipe-hint";
import { Tags } from "@/components/tags";
import { services } from "@/content/site";

export function Services() {
  return (
    <section id="servicos" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-40 max-sm:px-5 max-sm:pt-24">
      {/* O título fica preso à esquerda; cada serviço é uma afirmação grande, com mais ar que a trajetória. */}
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-title font-medium lg:sticky lg:top-24 lg:self-start">O que eu faço</h2>
        {/* A lista termina no texto do último serviço, sem fio nem respiro depois: o título solta junto com ele. */}
        <div className="swipe-track" style={{ "--n": services.length } as React.CSSProperties}>
          <div className="swipe-pin">
        <SwipeHint driven list="lista-servicos" count={services.length} />
        <ul id="lista-servicos" className="rows swipe divide-y divide-ink/14 border-t border-ink/14">
          {services.map((service) => (
            <li key={service.title} className="py-12 last:pb-0 max-sm:py-8">
              <div data-reveal className="flex flex-col gap-4">
                <h3 className="text-display font-medium">{service.title}</h3>
                <p className="max-w-[560px] text-lg leading-7 text-soft">{service.text}</p>
                <Tags tags={service.tags} />
              </div>
            </li>
          ))}
        </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

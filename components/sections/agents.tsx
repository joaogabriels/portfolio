import { AsciiCanvas } from "@/components/ascii/ascii-canvas";
import { SwipeHint } from "@/components/swipe-hint";
import { agents } from "@/content/site";

export function Agents() {
  return (
    <section id="agentes" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-40 max-sm:px-5 max-sm:pt-24">
      {/* Como em serviços: a apresentação fica presa à esquerda; à direita, o robô e o que o agente faz, em linhas curtas. */}
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_2fr]">
        <div data-reveal className="flex flex-col gap-8 lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-title font-medium">{agents.title}</h2>
          <p className="text-lg leading-7 text-soft">{agents.intro}</p>
          <div className="flex flex-col gap-3">
            <h3 className="text-sm text-soft">Também</h3>
            <ul className="rows divide-y divide-ink/14 border-y border-ink/14 text-base leading-6">
              {agents.how.map((item) => (
                <li key={item} className="py-3">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-10 max-sm:gap-6">
          <div data-ascii="robot" className="h-[360px] max-sm:h-[280px]">
            <AsciiCanvas piece="robot" label="Busto de robô em 3D desenhado em caracteres ASCII, virando a cabeça de um lado para o outro" />
          </div>
          <div className="swipe-track" style={{ "--n": agents.steps.length } as React.CSSProperties}>
            <div className="swipe-pin">
          <SwipeHint driven list="passos-agentes" count={agents.steps.length} />
          <ol id="passos-agentes" className="rows swipe divide-y divide-ink/14 border-y border-ink/14">
            {agents.steps.map((step, index) => (
              <li key={step.title} data-reveal className="grid grid-cols-[3rem_1fr] gap-x-4 py-6">
                <span aria-hidden="true" className="font-mono text-base leading-8 text-deep tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-xl font-medium">{step.title}</h3>
                  <p className="max-w-[560px] text-lg leading-7 text-soft">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

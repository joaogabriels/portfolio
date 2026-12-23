import Image from "next/image";

import type { Metric, Shot } from "@/content/site";
import { cn } from "@/lib/utils";

// Números grandes em linha, com a legenda embaixo.
export function Metrics({ metrics }: Readonly<{ metrics: Metric[] }>) {
  return (
    <dl className="grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-4">
      {metrics.map((metric) => (
        <div key={metric.label} className="flex flex-col-reverse justify-end gap-1 border-t border-ink/14 pt-4">
          <dt className="text-sm leading-5 text-soft">{metric.label}</dt>
          <dd className="text-3xl font-medium tracking-[-0.02em] tabular-nums">{metric.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// A tela inteira numa moldura: janela para o sistema, aparelho para o app.
export function Screen({ shot }: Readonly<{ shot: Shot }>) {
  return (
    <div
      className={cn(
        "overflow-hidden border border-ink/14 bg-ground shadow-[0_28px_60px_-36px_rgb(5_38_61/0.45)]",
        shot.phone ? "rounded-[28px] p-1.5" : "rounded-xl",
      )}
    >
      {!shot.phone && (
        <div aria-hidden="true" className="flex gap-1.5 border-b border-ink/14 px-3 py-2.5">
          {[0, 1, 2].map((dot) => (
            <i key={dot} className="size-2 rounded-full bg-ink/14" />
          ))}
        </div>
      )}
      <div className={cn(shot.phone && "overflow-hidden rounded-[22px]")}>
        {/* A legenda logo abaixo descreve a tela. */}
        <Image
          src={shot.src}
          alt=""
          width={shot.phone ? 780 : 2400}
          height={shot.phone ? 1688 : 1500}
          sizes={shot.phone ? "(min-width: 1024px) 280px, 50vw" : "(min-width: 640px) 600px, 100vw"}
          className="w-full"
        />
      </div>
    </div>
  );
}

// As telas do projeto aberto: as do sistema ocupam meia largura, as do app um quarto.
export function Shots({ shots }: Readonly<{ shots: Shot[] }>) {
  return (
    <div className="flex flex-col gap-6">
      <ul className="grid grid-cols-2 items-start gap-x-6 gap-y-10 lg:grid-cols-4">
        {shots.map((shot) => (
          <li key={shot.src} className={shot.phone ? undefined : "col-span-2"}>
            <figure className="flex flex-col gap-3">
              <Screen shot={shot} />
              <figcaption className="text-sm leading-5 text-soft">{shot.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <p className="text-sm leading-5 text-soft">As telas mostram dados fictícios, não os dados reais dos clientes.</p>
    </div>
  );
}

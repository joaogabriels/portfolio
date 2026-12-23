"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import { recommendations } from "@/content/site";
import { cn } from "@/lib/utils";

const subscribe = () => () => {};
const control =
  "inline-flex size-12 items-center justify-center rounded-full border border-ink/25 transition-colors hover:border-ink hover:bg-mist active:border-deep [&_svg]:size-5";

// Sem JavaScript os depoimentos ficam em lista; com ele, um por vez no mesmo lugar, trocados pelas setas.
export function Testimonials() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [active, setActive] = useState(0);
  const total = recommendations.length;
  const go = (step: number) => setActive((active + step + total) % total);

  return (
    <div
      data-reveal
      className="flex flex-col gap-8"
      role="group"
      aria-roledescription="carrossel"
      aria-label="Depoimentos"
    >
      {/* html.motion existe antes da pintura (app/layout.tsx): a pilha já nasce no HTML e a página não muda de altura ao hidratar. */}
      <div
        aria-live="polite"
        className="divide-y divide-ink/14 border-y border-ink/14 [.motion_&]:grid [.motion_&]:divide-y-0"
      >
        {recommendations.map(({ name, role, relation, text }, index) => (
          <figure
            key={name}
            inert={hydrated && index !== active}
            className={cn(
              "flex flex-col gap-8 py-12 max-sm:py-8",
              "[.motion_&]:col-start-1 [.motion_&]:row-start-1 [.motion_&]:transition-[opacity,visibility,translate] [.motion_&]:duration-500 [.motion_&]:ease-out motion-reduce:transition-none",
              index !== active &&
                "[.motion_&]:invisible [.motion_&]:translate-y-3 [.motion_&]:opacity-0",
            )}
          >
            <blockquote className="flex flex-col gap-4">
              {text.map((paragraph, line) => (
                <p
                  key={paragraph}
                  className={
                    line
                      ? "text-lg leading-7 text-soft"
                      : "text-3xl leading-10 tracking-[-0.02em] max-sm:text-2xl max-sm:leading-8"
                  }
                >
                  {paragraph}
                </p>
              ))}
            </blockquote>
            <figcaption className="flex flex-col text-base text-soft">
              <span className="font-medium text-ink">{name}</span>
              <span>{role}</span>
              <span>{relation}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {/* Os controles já ocupam o lugar antes de hidratar; sem JavaScript não aparecem. */}
      <div className="hidden items-center gap-3 [.motion_&]:flex">
        <button
          type="button"
          aria-label="Depoimento anterior"
          onClick={() => go(-1)}
          className={control}
        >
          <ArrowLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Próximo depoimento"
          onClick={() => go(1)}
          className={control}
        >
          <ArrowRight aria-hidden="true" />
        </button>
        <p className="ml-3 text-base text-soft tabular-nums">
          {String(active + 1).padStart(2, "0")} /{" "}
          {String(total).padStart(2, "0")}
        </p>
      </div>
    </div>
  );
}

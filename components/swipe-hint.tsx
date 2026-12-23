"use client";

import { ArrowDown, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

// Só no celular: os traços mostram em que item da fila (.swipe, app/globals.css) se está, e o texto avisa como ela anda.
// driven: a fila fica presa na tela (.swipe-track e .swipe-pin) e anda para o lado conforme a página rola para baixo.
export function SwipeHint({ list, count, driven }: Readonly<{ list: string; count: number; driven?: boolean }>) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = document.getElementById(list);
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setActive(max > 0 ? Math.round((el.scrollLeft / max) * (count - 1)) : 0);
    };
    el.addEventListener("scroll", update, { passive: true });
    return () => el.removeEventListener("scroll", update);
  }, [list, count]);

  useEffect(() => {
    const el = document.getElementById(list);
    const pin = el?.closest<HTMLElement>(".swipe-pin");
    const track = pin?.parentElement;
    if (!driven || !el || !pin || !track) return;
    const mobile = matchMedia("(max-width: 639px) and (prefers-reduced-motion: no-preference)");
    const drive = () => {
      const room = track.offsetHeight - pin.offsetHeight; // a sobra de altura da trilha é o percurso
      if (!mobile.matches || room <= 0) return;
      const at = (parseFloat(getComputedStyle(pin).top) - track.getBoundingClientRect().top) / room;
      el.scrollLeft = Math.min(1, Math.max(0, at)) * (el.scrollWidth - el.clientWidth);
    };
    drive();
    addEventListener("scroll", drive, { passive: true });
    return () => removeEventListener("scroll", drive);
  }, [list, driven]);

  const Arrow = driven ? ArrowDown : ArrowRight;
  return (
    <div aria-hidden="true" className="mb-4 flex items-center justify-between gap-4 text-sm text-soft sm:hidden">
      <div className="flex gap-1.5">
        {Array.from({ length: count }, (_, index) => (
          <i key={index} className={cn("h-0.5 w-6 rounded-full transition-colors motion-reduce:transition-none", index === active ? "bg-ink" : "bg-ink/14")} />
        ))}
      </div>
      <p className="flex items-center gap-1.5">
        {active === count - 1 ? "Fim da lista" : driven ? "Continua rolando" : "Arrasta pro lado"}
        {active < count - 1 && <Arrow className="size-4" />}
      </p>
    </div>
  );
}

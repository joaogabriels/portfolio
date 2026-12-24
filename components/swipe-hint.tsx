"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

// Só no celular: os traços mostram em que item da fila (.swipe, app/globals.css) se está, e o texto avisa que ela passa para o lado.
export function SwipeHint({ list, count }: Readonly<{ list: string; count: number }>) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = document.getElementById(list);
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const index = max > 0 ? Math.round((el.scrollLeft / max) * (count - 1)) : 0;
      setActive(index);
      // A fila tem a altura do item mais alto: sem isto, os itens curtos deixam um vazio embaixo. Fora do celular (max = 0), volta ao natural.
      const item = el.children[index];
      el.style.height = max > 0 && item instanceof HTMLElement ? `${item.offsetHeight + el.offsetHeight - el.clientHeight}px` : "";
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [list, count]);

  return (
    <div aria-hidden="true" className="mb-4 flex items-center justify-between gap-4 text-sm text-soft sm:hidden">
      <div className="flex gap-1.5">
        {Array.from({ length: count }, (_, index) => (
          <i key={index} className={cn("h-0.5 w-6 rounded-full transition-colors motion-reduce:transition-none", index === active ? "bg-ink" : "bg-ink/14")} />
        ))}
      </div>
      <p className="flex items-center gap-1.5">
        {active === count - 1 ? "Fim da lista" : "Arrasta pro lado"}
        {active < count - 1 && <ArrowRight className="size-4" />}
      </p>
    </div>
  );
}

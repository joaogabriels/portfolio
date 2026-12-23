"use client";

import { useEffect, useRef } from "react";

// A luz atrás da esfera. O fundo em CSS (.hero-light, app/globals.css) é a primeira pintura e o que fica sem WebGL,
// sem JavaScript ou com movimento reduzido; o canvas entra por cima, em fusão, quando o three.js chega.
export function HeroLight() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let destroy: (() => void) | undefined;
    const start = async () => {
      const { mountLight } = await import("@/lib/atmosphere/light");
      // Avaliar o módulo e criar o contexto em tarefas separadas: juntas travariam a página por mais tempo.
      await new Promise((resolve) => setTimeout(resolve));
      if (!cancelled) destroy = mountLight(canvas);
    };
    // O three.js custa duas tarefas longas em celular. Elas esperam a abertura sair e a página ficar ociosa, e
    // recuam se a pessoa acabou de tocar, rolar ou digitar. Sem WebGL ou sem o chunk, fica o CSS.
    let input = -Infinity;
    const touched = () => (input = performance.now());
    const events = ["pointerdown", "keydown", "wheel", "touchmove", "scroll"] as const;
    for (const name of events) addEventListener(name, touched, { passive: true, capture: true });
    let timer = 0;
    let idle = 0;
    const attempt = () => {
      if (cancelled) return;
      const busy = document.documentElement.classList.contains("intro") || performance.now() - input < 1200;
      if (busy) timer = window.setTimeout(attempt, 600);
      else if (typeof requestIdleCallback === "function") idle = requestIdleCallback(() => (performance.now() - input < 1200 ? attempt() : void start().catch(() => {})), { timeout: 4000 });
      else void start().catch(() => {});
    };
    timer = window.setTimeout(attempt, 1200);
    return () => {
      cancelled = true;
      for (const name of events) removeEventListener(name, touched, { capture: true });
      clearTimeout(timer);
      window.cancelIdleCallback?.(idle);
      destroy?.();
    };
  }, []);

  return (
    <div aria-hidden="true" className="hero-light">
      <canvas ref={ref} />
    </div>
  );
}

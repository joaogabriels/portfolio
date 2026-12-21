"use client";

import { useEffect, useRef } from "react";

// Só desenha: quem decide mostrar e encerrar por entrada é o script do head (app/layout.tsx).
export function Intro() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const root = document.documentElement;
    if (!canvas || !root.classList.contains("intro")) return;
    let cancelled = false;
    let raf = 0;
    void import("@/lib/ascii/intro").then(({ drawIntro, INTRO_MS }) => {
      if (cancelled) return;
      // Contado desde que a cobertura apareceu, e não da hidratação, para o fim não ser cortado.
      const start = performance.now() - Number(canvas.getAnimations()[0]?.currentTime ?? 0);
      let last = -Infinity;
      const loop = (now: number) => {
        const ms = Math.max(0, now - start);
        // Se o CSS já escondeu a cobertura (JS atrasado), não há o que desenhar.
        if (!root.classList.contains("intro") || ms >= INTRO_MS || getComputedStyle(canvas).visibility === "hidden") {
          root.classList.remove("intro");
          return;
        }
        raf = requestAnimationFrame(loop);
        if (now - last < 40) return;
        last = now;
        drawIntro(canvas, ms);
        canvas.style.background = "transparent";
      };
      raf = requestAnimationFrame(loop);
    }).catch(() => root.classList.remove("intro"));
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      data-intro
      aria-hidden="true"
      className="intro-cover bg-ground pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}

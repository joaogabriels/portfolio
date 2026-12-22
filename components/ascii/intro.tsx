"use client";

import { useEffect, useRef } from "react";

import type { Request } from "@/lib/ascii/worker";

// Só desenha: quem decide mostrar e encerrar por entrada é o script do head (app/layout.tsx).
export function Intro() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const root = document.documentElement;
    if (!canvas || !root.classList.contains("intro")) return;
    let raf = 0;
    let worker: Worker | undefined;
    let stopped = false;
    const end = () => root.classList.remove("intro");
    const stop = () => {
      stopped = true;
      cancelAnimationFrame(raf);
      worker?.terminate();
      ended.disconnect();
      canvas.removeEventListener("animationend", end);
      removeEventListener("resize", resize);
    };
    let resize = () => {};
    // Entrada, fim da chuva ou CSS: a classe sai e tudo para.
    const ended = new MutationObserver(() => {
      if (!root.classList.contains("intro")) stop();
    });
    ended.observe(root, { attributeFilter: ["class"] });
    canvas.addEventListener("animationend", end); // o CSS escondeu a cobertura

    const play = async () => {
      const { drawIntro, introAssets, loadIntroFont, sizeOf, INTRO_MS } = await import("@/lib/ascii/intro");
      // Contado desde que a cobertura apareceu, e não da hidratação, para o fim não ser cortado.
      const start = performance.now() - Number(canvas.getAnimations()[0]?.currentTime ?? 0);
      await loadIntroFont().catch(() => {});
      if (stopped) return;
      // Se o CSS já escondeu a cobertura (JS atrasado), não há o que desenhar.
      if (performance.now() - start >= INTRO_MS || getComputedStyle(canvas).visibility === "hidden") return end();
      const size = sizeOf(canvas);
      const assets = introAssets(size);

      const onMainThread = () => {
        const ctx = canvas.getContext("2d")!;
        let last = -Infinity;
        const loop = (now: number) => {
          const ms = Math.max(0, now - start);
          if (ms >= INTRO_MS) return end();
          raf = requestAnimationFrame(loop);
          if (now - last < 40) return;
          last = now;
          const next = sizeOf(canvas);
          const W = Math.round(next.w * next.dpr);
          const H = Math.round(next.h * next.dpr);
          if (canvas.width !== W || canvas.height !== H) {
            canvas.width = W;
            canvas.height = H;
          }
          drawIntro(ctx, next, assets, ms);
          canvas.style.background = "transparent";
        };
        raf = requestAnimationFrame(loop);
      };

      if (typeof Worker !== "function" || !canvas.transferControlToOffscreen) return onMainThread();
      let transferred = false;
      // O canvas só é entregue depois de o worker responder: até aqui dá para desenhar sem ele.
      const fail = () => {
        worker?.terminate();
        if (transferred) end();
        else if (!stopped) onMainThread();
      };
      try {
        worker = new Worker(new URL("../../lib/ascii/worker.ts", import.meta.url));
      } catch {
        return onMainThread();
      }
      worker.onerror = fail;
      worker.onmessage = async ({ data }) => {
        if (data === "done") return end();
        if (data === "drawn") return void (canvas.style.background = "transparent");
        try {
          const [glyphs, labels] = await Promise.all([createImageBitmap(assets.glyphs), createImageBitmap(assets.labels)]);
          if (stopped) return;
          const off = canvas.transferControlToOffscreen(); // vale uma vez por canvas
          transferred = true;
          worker!.postMessage(
            { type: "intro", canvas: off, assets: { ...assets, glyphs, labels }, size: sizeOf(canvas), startAt: performance.timeOrigin + start } satisfies Request,
            [off, glyphs, labels],
          );
          resize = () => worker!.postMessage({ type: "size", size: sizeOf(canvas) } satisfies Request);
          addEventListener("resize", resize);
        } catch {
          // Canvas já entregue numa montagem anterior não desenha mais.
          transferred = true;
          fail();
        }
      };
    };
    play().catch(end);
    return stop;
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

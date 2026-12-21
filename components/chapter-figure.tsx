"use client";

import { useEffect, useRef } from "react";

import type { DiagramId } from "@/content/site";

export function ChapterFigure({ name, label }: Readonly<{ name: DiagramId; label: string }>) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current!;
    const playing = () => document.documentElement.dataset.motion !== "paused"; // movimento reduzido: a figura já fica parada
    let cancelled = false;
    let figure: { update(options: { play: boolean }): void; destroy(): void } | undefined;
    const sync = () => figure?.update({ play: playing() });
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        // Sem o chunk o painel fica vazio, ainda com o rótulo.
        void import("@/lib/figures").then((figures) => {
          if (!cancelled) figure = figures[name](host, { theme: "light", intensity: 0.7, play: playing() });
        }).catch(() => {});
      },
      { rootMargin: "600px 0px" },
    );
    near.observe(host);
    document.addEventListener("motionchange", sync);
    return () => {
      cancelled = true;
      near.disconnect();
      document.removeEventListener("motionchange", sync);
      figure?.destroy();
    };
  }, [name]);

  return (
    <div className="figure-panel grid aspect-square w-full items-center overflow-hidden rounded-[28px]">
      <div ref={ref} role="img" aria-label={label} className="aspect-[5/4] w-full" />
    </div>
  );
}

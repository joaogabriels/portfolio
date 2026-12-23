"use client";

import { useEffect, useRef } from "react";

import type { PieceName } from "@/lib/ascii/pieces";
import type { Request } from "@/lib/ascii/worker";

// Sem label o canvas é decorativo e fica sobre a imagem de um projeto: com movimento reduzido, só a imagem aparece.
// drawIn: na carga direta da página de projeto (classe "draw", do head) a capa entra desenhando-se.
type Props = { piece: PieceName; label?: string; labels?: string[]; className?: string; drawIn?: boolean };

export function AsciiCanvas({ piece, label, labels, className, drawIn }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const names = labels?.join("|") ?? "";
  const decorative = !label;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || (decorative && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    const root = document.documentElement;
    let cancelled = false;
    let handle: { destroy(): void } | undefined;
    let cover: MutationObserver | undefined;
    let near: IntersectionObserver | undefined;
    // Sob a abertura a esfera não se vê, e desenhá-la disputaria a thread com ela.
    const uncovered = () =>
      new Promise<void>((resolve) => {
        if (!root.classList.contains("intro")) return resolve();
        cover = new MutationObserver(() => {
          if (root.classList.contains("intro")) return;
          cover?.disconnect();
          resolve();
        });
        cover.observe(root, { attributeFilter: ["class"] });
      });
    // Cada desenho tem o seu worker, criado só quando a rolagem chega perto.
    const approached = () =>
      new Promise<void>((resolve) => {
        near = new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            near?.disconnect();
            resolve();
          },
          { rootMargin: "600px 0px" },
        );
        near.observe(canvas);
      });
    const load = async () => {
      await Promise.all([uncovered(), approached()]);
      const [{ mount }, { pieces }] = await Promise.all([import("@/lib/ascii/engine"), import("@/lib/ascii/pieces")]);
      if (cancelled) return;
      const spawn = () => {
        const worker = new Worker(new URL("../../lib/ascii/worker.ts", import.meta.url));
        worker.postMessage({ type: "piece", name: piece } satisfies Request);
        return worker;
      };
      handle = mount(canvas, pieces[piece](names ? names.split("|") : []), spawn, drawIn && root.classList.contains("draw"));
      document.dispatchEvent(new Event("asciimount"));
    };
    // Sem o chunk o canvas fica vazio; o conteúdo não depende dele, e a imagem da capa volta.
    load().catch(() => root.classList.remove("draw"));
    return () => {
      cancelled = true;
      if (drawIn) root.classList.remove("draw"); // vale só para a página em que o documento foi carregado
      cover?.disconnect();
      near?.disconnect();
      handle?.destroy();
    };
  }, [piece, names, decorative, drawIn]);

  return (
    <canvas
      ref={ref}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`block h-full w-full ${className ?? ""}`}
    />
  );
}

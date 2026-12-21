"use client";

import { useEffect, useRef } from "react";

import type { Drawn } from "@/lib/ascii/diagrams";

type Props = { label?: string; className?: string } & (
  | { piece: "sphere"; labels: string[] }
  | { piece: "numeral"; n: number }
  | { piece: "monument" }
  | { piece: "diagram"; id: Drawn }
);

// Sem rótulo o canvas é decorativo.
export function AsciiCanvas({ label, className, ...props }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const spec = JSON.stringify(props);

  useEffect(() => {
    const canvas = ref.current;
    let cancelled = false;
    let handle: { destroy(): void } | undefined;
    let cover: MutationObserver | undefined;
    // Sob a abertura a esfera não se vê, e desenhá-la disputaria a thread com ela.
    const uncovered = () =>
      new Promise<void>((resolve) => {
        const root = document.documentElement;
        if (!root.classList.contains("intro")) return resolve();
        cover = new MutationObserver(() => {
          if (root.classList.contains("intro")) return;
          cover?.disconnect();
          resolve();
        });
        cover.observe(root, { attributeFilter: ["class"] });
      });
    const load = async () => {
      const props = JSON.parse(spec) as Props;
      if (props.piece === "sphere") await uncovered();
      const [{ mount }, piece] = await Promise.all([
        import("@/lib/ascii/engine"),
        props.piece === "sphere"
          ? import("@/lib/ascii/sphere").then((m) => m.createSphere(props.labels))
          : props.piece === "numeral"
            ? import("@/lib/ascii/numeral").then((m) => m.createNumeral(props.n))
            : props.piece === "diagram"
              ? import("@/lib/ascii/diagrams").then((m) => m.createDiagram(props.id))
              : import("@/lib/ascii/monument").then((m) => m.createMonument()),
      ]);
      if (cancelled || !canvas) return;
      handle = mount(canvas, piece);
      document.dispatchEvent(new Event("asciimount"));
    };
    // Sem o chunk o canvas fica vazio; o conteúdo não depende dele.
    load().catch(() => {});
    return () => {
      cancelled = true;
      cover?.disconnect();
      handle?.destroy();
    };
  }, [spec]);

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

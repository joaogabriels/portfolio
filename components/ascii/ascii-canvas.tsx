"use client";

import { useEffect, useRef } from "react";

type Props = { label?: string; className?: string } & (
  | { piece: "sphere"; labels: string[] }
  | { piece: "numeral"; n: number }
  | { piece: "monument" }
);

// Sem rótulo o canvas é decorativo.
export function AsciiCanvas({ label, className, ...props }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const spec = JSON.stringify(props);

  useEffect(() => {
    const canvas = ref.current;
    let cancelled = false;
    let handle: { destroy(): void } | undefined;
    const load = async () => {
      const props = JSON.parse(spec) as Props;
      const [{ mount }, piece] = await Promise.all([
        import("@/lib/ascii/engine"),
        props.piece === "sphere"
          ? import("@/lib/ascii/sphere").then((m) => m.createSphere(props.labels))
          : props.piece === "numeral"
            ? import("@/lib/ascii/numeral").then((m) => m.createNumeral(props.n))
            : import("@/lib/ascii/monument").then((m) => m.createMonument()),
      ]);
      if (!cancelled && canvas) handle = mount(canvas, piece);
    };
    void load();
    return () => {
      cancelled = true;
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

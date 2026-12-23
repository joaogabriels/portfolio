import Image from "next/image";

import { AsciiCanvas } from "@/components/ascii/ascii-canvas";
import type { Project } from "@/content/site";

// A imagem é o que aparece sem JavaScript e com movimento reduzido; desenhado, o canvas a substitui.
// drawIn: na página do projeto, carregada direto, a imagem não aparece antes e o canvas entra desenhando-se.
export function ProjectCover({ project, alt, sizes, eager, drawIn }: Readonly<{ project: Project; alt: string; sizes: string; eager?: boolean; drawIn?: boolean }>) {
  return (
    <div data-draw={drawIn ? "" : undefined} className="relative aspect-[4/3] w-full">
      <AsciiCanvas piece={project.piece} drawIn={drawIn} className="peer absolute inset-0 motion-reduce:hidden" />
      <Image
        src={project.cover}
        alt={alt}
        width={1520}
        height={1140}
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        className="pointer-events-none h-full w-full motion-safe:peer-data-drawn:opacity-0"
      />
    </div>
  );
}

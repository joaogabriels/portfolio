import { AsciiCanvas } from "@/components/ascii/ascii-canvas";
import { Badge } from "@/components/ui/badge";
import { chapters } from "@/content/site";
import { cn } from "@/lib/utils";

export function Chapters() {
  return (
    <section aria-label="Capítulos da trajetória" className="relative z-[1] pt-16">
      {chapters.map((chapter, index) => {
        const number = String(index + 1).padStart(2, "0");
        return (
          <article key={chapter.title} data-chapter className="cine:h-[210vh]">
            <div className="cine:sticky cine:top-0 cine:flex cine:h-screen cine:items-center">
              <div
                className={cn(
                  "mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-24 gap-y-12 px-10 py-[72px] max-sm:px-5 cine:w-full cine:flex-nowrap", // preso, quebrar em duas linhas passaria da tela
                  index % 2 && "flex-row-reverse",
                )}
              >
                <div data-chapter-panel className="max-w-[540px] flex-[1.1_1_420px] cine:min-w-0 cine:max-w-[min(540px,calc((100vh-144px)*5/6))]">
                  <div
                    data-ascii="diagram"
                    data-ascii-id={chapter.diagram}
                    className="aspect-[5/6] w-full rounded-[28px] bg-sky/14"
                  >
                    {chapter.diagram === "screen" && (
                      <AsciiCanvas piece="diagram" id={chapter.diagram} label={chapter.diagramLabel} />
                    )}
                  </div>
                </div>
                <div className="flex flex-[1_1_380px] flex-col gap-7 cine:min-w-0">
                  <div data-ascii="numeral" data-ascii-id={number} className="-ml-2.5 h-[200px] w-80 max-w-full origin-bottom-left">
                    <AsciiCanvas piece="numeral" n={index + 1} />
                  </div>
                  <div data-chapter-body className="flex flex-col gap-5">
                    <p className="text-[14px] font-semibold text-deep tabular-nums">{chapter.period}</p>
                    <h3 className="text-[clamp(40px,4vw,56px)] leading-none font-medium tracking-[-0.04em]">
                      {chapter.title}
                    </h3>
                    <p className="max-w-[480px] text-[19px] leading-[30px]">{chapter.text}</p>
                    <ul className="flex flex-wrap gap-2">
                      {chapter.tags.map((tag) => (
                        <li key={tag} className="flex">
                          <Badge>{tag}</Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}

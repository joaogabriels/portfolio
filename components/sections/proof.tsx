import { ArrowUpRight } from "lucide-react";

import { ProjectList } from "@/components/project-list";
import { site } from "@/content/site";

const links = [
  ["GitHub", site.github],
  ["LinkedIn", site.linkedin],
  ["Currículo em PDF", site.resume],
];

export function Proof() {
  return (
    <section id="projetos" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-40 max-sm:px-5 max-sm:pt-24">
      <div className="flex flex-col gap-4">
        <h2 className="text-title font-medium">Projetos</h2>
        <div data-reveal className="flex flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <p className="text-xl leading-8 text-soft tabular-nums">Três sistemas entregues em 2026 com a equipe da Pro Apps.</p>
            <div className="flex flex-wrap gap-x-6">
              {links.map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  rel="noopener"
                  className="link-line flex min-h-11 items-center gap-1 text-base font-medium hover:text-deep active:text-ink [&_svg]:size-4"
                >
                  {label}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
          <ProjectList />
        </div>
      </div>
    </section>
  );
}

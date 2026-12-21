import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Mark } from "@/components/mark";
import { Button } from "@/components/ui/button";
import { projects, site } from "@/content/site";
import { hasCover } from "@/lib/cover";

const links = [
  ["GitHub", site.github],
  ["LinkedIn", site.linkedin],
  ["Currículo em PDF", site.resume],
];

export function Proof() {
  return (
    <section id="projetos" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-[200px] max-sm:px-5">
      <div data-reveal className="flex flex-col gap-14">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="flex flex-[1_1_520px] flex-col gap-6">
            <p className="text-[13px] font-bold tracking-[0.12em] text-deep">02 — PROVAS</p>
            <h2 className="text-[clamp(48px,6vw,88px)] leading-[1.02] font-medium tracking-[-0.045em] max-sm:text-[40px]">
              Não acredita? Pode <Mark>conferir</Mark>.
            </h2>
            <p className="max-w-[520px] text-[19px] leading-[30px] text-soft">
              Projetos, código e currículo. Está tudo aqui.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {links.map(([label, href]) => (
              <Button
                key={label}
                asChild
                variant="pill"
                className="gap-2 bg-white/65 px-5 shadow-[0_12px_28px_-18px_rgba(0,105,180,0.5)] [&_svg]:size-[18px]"
              >
                <a href={href} rel="noopener">
                  {label}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
            ))}
          </div>
        </div>
        <ul className="flex flex-wrap gap-8">
          {projects.map((project) => (
            <li key={project.slug} className="flex flex-[1_1_320px]">
              <Link href={`/projetos/${project.slug}`} className="flex w-full flex-col gap-5">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-sky/12">
                  {/* O título logo abaixo já nomeia o projeto. */}
                  {hasCover(project.cover) && (
                    <Image
                      src={project.cover}
                      alt=""
                      width={760}
                      height={570}
                      sizes="(min-width: 1200px) 352px, 100vw"
                      className="h-full w-full"
                    />
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-[20px] leading-[26px] font-semibold">{project.title}</h3>
                  <p className="text-[15px] leading-[22px] text-soft">
                    {project.year} · {project.summary}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

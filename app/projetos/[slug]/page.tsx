import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { Mark } from "@/components/mark";
import { PageShell } from "@/components/page-shell";
import { Contact } from "@/components/sections/contact";
import { Badge } from "@/components/ui/badge";
import { projects, site } from "@/content/site";
import { hasCover } from "@/lib/cover";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return projects.find((project) => project.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await find(params);
  return { title: `${project.title} - ${site.name}`, description: project.summary };
}

const row = "grid gap-x-12 gap-y-3 sm:grid-cols-[200px_1fr]";
const term = "text-[12px] leading-[26px] font-bold tracking-[0.12em] text-soft";
const value = "max-w-[640px] text-[19px] leading-[30px]";

export default async function ProjectPage({ params }: Props) {
  const project = await find(params);
  const words = project.title.split(" ");
  const last = words.pop();

  return (
    <PageShell>
      <article className="relative z-[1] mx-auto flex max-w-[1200px] flex-col gap-14 px-10 pt-[72px] max-sm:px-5">
        <div className="flex flex-col gap-6">
          <p className="text-[13px] font-bold tracking-[0.12em] text-deep">PROJETO — {project.year}</p>
          <h1 className="max-w-[1040px] text-[clamp(48px,6vw,88px)] leading-[1.02] font-medium tracking-[-0.045em] max-sm:text-[40px]">
            {words.join(" ")} <Mark>{last}</Mark>.
          </h1>
          <p className="max-w-[720px] text-[22px] leading-[34px]">{project.summary}</p>
        </div>

        <div className="rounded-[28px] bg-sky/12 p-10 max-sm:p-3">
          <div className="mx-auto aspect-[4/3] w-full max-w-[760px]">
            {hasCover(project.cover) && (
              <Image
                src={project.cover}
                alt={project.coverAlt}
                width={760}
                height={570}
                sizes="(min-width: 860px) 760px, 100vw"
                loading="eager"
                className="h-full w-full"
              />
            )}
          </div>
        </div>

        <dl className="flex flex-col gap-10">
          <div className={row}>
            <dt className={term}>PROBLEMA</dt>
            <dd className={value}>{project.problem}</dd>
          </div>
          <div className={row}>
            <dt className={term}>O QUE FOI FEITO</dt>
            <dd className={value}>
              <ul>
                {project.built.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </dd>
          </div>
          <div className={row}>
            <dt className={term}>PAPEL</dt>
            <dd className={value}>{project.role}</dd>
          </div>
          <div className={row}>
            <dt className={term}>TECNOLOGIAS</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {project.stack.map((item) => (
                  <li key={item} className="flex">
                    <Badge>{item}</Badge>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </article>
      <Contact />
    </PageShell>
  );
}

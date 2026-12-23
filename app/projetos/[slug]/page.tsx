import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";

import { PageShell } from "@/components/page-shell";
import { ScrollMotion } from "@/components/scroll-motion";
import { Contact } from "@/components/sections/contact";
import { ProjectCover } from "@/components/project-cover";
import { ProjectFacts } from "@/components/project-facts";
import { Metrics, Shots } from "@/components/shots";
import { projects, site } from "@/content/site";
import { jsonLdString, projectJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return projects.find((project) => project.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await find(params);
  return {
    title: `${project.title} - ${site.name}`,
    description: project.summary,
    alternates: { canonical: `/projetos/${project.slug}` },
  };
}

export default async function ProjectPage({ params }: Props) {
  const project = await find(params);
  const jsonLd = jsonLdString(projectJsonLd(project.slug));

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <article className="relative z-[1] mx-auto flex max-w-[1200px] flex-col gap-12 px-10 pt-16 max-sm:px-5">
        <div className="flex flex-col gap-6">
          <h1 className="max-w-[860px] text-display font-medium">{project.title}</h1>
          <div data-reveal className="flex flex-col gap-2">
            <p className="max-w-[620px] text-xl leading-8">{project.summary}</p>
            <p className="text-base text-soft tabular-nums">Projeto de {project.year}</p>
          </div>
        </div>

        {/* Moldura e capa têm os mesmos nomes do cartão da home: vindo de lá, viajam até aqui. O título só se funde. */}
        <div className="relative p-10 max-sm:p-3">
          <ViewTransition name={`moldura-${project.slug}`} share="morph" default="none">
            <span className="absolute inset-0 rounded-2xl border border-ink/14" />
          </ViewTransition>
          <div className="relative mx-auto max-w-[760px]">
            <ViewTransition name={`capa-${project.slug}`} share="morph" default="none">
              <ProjectCover project={project} alt={project.coverAlt} sizes="(min-width: 860px) 760px, 100vw" eager drawIn />
            </ViewTransition>
          </div>
        </div>

        {project.metrics.length > 0 && <Metrics metrics={project.metrics} />}
        {project.shots.length > 0 && <Shots shots={project.shots} />}
        <ProjectFacts project={project} />
      </article>
      <Contact />
      <ScrollMotion />
    </PageShell>
  );
}

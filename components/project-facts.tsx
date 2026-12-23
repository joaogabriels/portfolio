import { Tags } from "@/components/tags";
import type { Project } from "@/content/site";

// compact: dentro do cartão aberto na home, com o termo acima do valor.
export function ProjectFacts({ project, compact }: Readonly<{ project: Project; compact?: boolean }>) {
  const row = compact ? "flex flex-col gap-1" : "grid items-baseline gap-x-12 gap-y-3 sm:grid-cols-[1fr_3fr]";
  const term = compact ? "text-sm text-soft" : "text-base leading-7 text-soft";
  const value = compact ? "text-base leading-6" : "max-w-[640px] text-lg leading-7";
  // Na página as linhas entram ao rolar; no cartão, escondido até abrir, não.
  const reveal = compact ? undefined : "";

  return (
    <dl className={compact ? "flex flex-col gap-5" : "flex flex-col gap-10"}>
      <div data-reveal={reveal} className={row}>
        <dt className={term}>Problema</dt>
        <dd className={value}>{project.problem}</dd>
      </div>
      <div data-reveal={reveal} className={row}>
        <dt className={term}>O que foi feito</dt>
        <dd className={value}>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-sky">
            {project.built.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </dd>
      </div>
      <div data-reveal={reveal} className={row}>
        <dt className={term}>Papel</dt>
        <dd className={value}>{project.role}</dd>
      </div>
      <div data-reveal={reveal} className={row}>
        <dt className={term}>Tecnologias</dt>
        <dd>
          <Tags tags={project.stack} />
        </dd>
      </div>
    </dl>
  );
}

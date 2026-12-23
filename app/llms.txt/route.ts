import { agents, experiences, projects, services, site } from "@/content/site";

// Resumo em Markdown para assistentes de IA (convenção llms.txt), montado a partir de content/site.ts para não desatualizar.
export const dynamic = "force-static";

export function GET() {
  const link = (path: string) => new URL(path, site.url).href;
  const text = [
    `# ${site.name}`,
    `> ${site.description}`,
    [site.summary, ...site.about].join("\n\n"),
    [
      "## Dados",
      `- Cargo: ${site.role}, ${site.current}`,
      `- Base: ${site.base}, Brasil (Grande Belo Horizonte). Atende ${site.serves.join(", ")}`,
      `- Na área desde ${site.since}`,
      `- Formação: ${site.education}`,
      `- Idiomas: ${site.languages}`,
      `- Tecnologias: ${site.skills.join(", ")}`,
    ].join("\n"),
    ["## Serviços", ...services.map(({ title, text }) => `- ${title}: ${text}`)].join("\n"),
    [`## ${agents.title}`, agents.intro, ...agents.steps.map(({ title, text }) => `- ${title}: ${text}`)].join("\n"),
    ["## Projetos", ...projects.map(({ slug, title, year, summary, stack }) => `- [${title}](${link(`/projetos/${slug}`)}) (${year}): ${summary} Tecnologias: ${stack.join(", ")}.`)].join("\n"),
    ["## Experiência", ...experiences.map(({ period, title, text }) => `- ${title} (${period}): ${text}`)].join("\n"),
    ["## Contato", `- E-mail: ${site.email}`, `- Agenda para sugerir uma conversa de 30 minutos: ${link("/#contato")}`, `- GitHub: ${site.github}`, `- LinkedIn: ${site.linkedin}`, `- Currículo: ${link(site.resume)}`].join("\n"),
  ].join("\n\n");
  return new Response(text + "\n", { headers: { "content-type": "text/markdown; charset=utf-8" } });
}

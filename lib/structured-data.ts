import { projects, services, site } from "../content/site.ts";

export function homeJsonLd(): object {
  const home = new URL("/", site.url).href;
  const person = { "@id": `${home}#pessoa` };
  const [locality, region] = site.base.split(", ");

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        ...person,
        name: site.name,
        url: home,
        jobTitle: site.role,
        description: site.summary,
        email: `mailto:${site.email}`,
        address: { "@type": "PostalAddress", addressLocality: locality, addressRegion: region, addressCountry: "BR" },
        image: new URL("/joao-evangelista.jpg", site.url).href,
        knowsAbout: [...site.areas, ...site.skills],
        knowsLanguage: ["pt-BR", "en"],
        worksFor: { "@type": "Organization", name: site.employer },
        alumniOf: { "@type": "CollegeOrUniversity", name: site.school },
        sameAs: [site.github, site.linkedin],
      },
      { "@type": "WebSite", "@id": `${home}#site`, name: site.name, url: home, inLanguage: "pt-BR", publisher: person },
      { "@type": "ProfilePage", "@id": `${home}#perfil`, url: home, name: `${site.name} - ${site.title}`, description: site.description, inLanguage: "pt-BR", mainEntity: person },
      ...services.map(({ title, text }, index) => ({
        "@type": "Service",
        "@id": `${home}#servico-${index + 1}`,
        name: title,
        description: text,
        provider: person,
        areaServed: site.serves,
      })),
    ],
  };
}

// Cada projeto como obra, ligada à pessoa da home, com o caminho de volta.
export function projectJsonLd(slug: string): object {
  const home = new URL("/", site.url).href;
  const project = projects.find((p) => p.slug === slug)!;
  const url = new URL(`/projetos/${slug}`, site.url).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#projeto`,
        name: project.title,
        url,
        description: project.summary,
        dateCreated: project.year,
        inLanguage: "pt-BR",
        keywords: project.stack.join(", "),
        image: new URL(project.cover, site.url).href,
        author: { "@id": `${home}#pessoa` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: home },
          { "@type": "ListItem", position: 2, name: project.title, item: url },
        ],
      },
    ],
  };
}

export const jsonLdString = (data: object): string => JSON.stringify(data).replace(/</g, "\\u003c");

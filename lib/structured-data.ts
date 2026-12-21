import { chapters, site } from "../content/site.ts";

export function homeJsonLd(): object {
  const home = new URL("/", site.url).href;
  const person = { "@id": `${home}#pessoa` };
  const [locality, region] = site.base.split(", ");
  // O serviço é o último capítulo da página: "Projetos freelance".
  const offer = chapters[chapters.length - 1];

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
        knowsAbout: site.areas,
        sameAs: [site.github, site.linkedin],
      },
      { "@type": "WebSite", "@id": `${home}#site`, name: site.name, url: home, inLanguage: "pt-BR", publisher: person },
      {
        "@type": "Service",
        "@id": `${home}#servico`,
        name: "Projetos freelance",
        description: offer.text,
        serviceType: offer.tags,
        provider: person,
      },
    ],
  };
}

export const jsonLdString = (data: object): string => JSON.stringify(data).replace(/</g, "\\u003c");

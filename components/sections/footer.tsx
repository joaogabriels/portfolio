import Link from "next/link";

import { AsciiCanvas } from "@/components/ascii/ascii-canvas";
import { MotionToggle } from "@/components/ascii/motion-toggle";
import { Clock } from "@/components/clock";
import { site } from "@/content/site";

const columns = [
  {
    title: "Navegar",
    links: [
      ["Início", "/#inicio"],
      ["Trajetória", "/#trajetoria"],
      ["Projetos", "/#projetos"],
    ],
  },
  {
    title: "Provas",
    links: [
      ["GitHub", site.github],
      ["LinkedIn", site.linkedin],
      ["Currículo", site.resume],
    ],
  },
  {
    title: "Contato",
    links: [
      ["Vamos conversar", "#contato"],
      [site.email, `mailto:${site.email}`],
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative z-[1]">
      <div data-reveal className="mx-auto flex max-w-[1200px] flex-col gap-16 px-10 pt-10 pb-16 max-sm:px-5">
        <div className="flex flex-wrap justify-between gap-12">
          <div className="flex max-w-[380px] flex-[1_1_300px] flex-col gap-2">
            <p className="text-xl font-medium">{site.name}</p>
            <p className="text-base text-soft">
              {site.role} em Betim, na Grande Belo Horizonte. Aberto a projetos de todo o Brasil e a boas conversas.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-16 gap-y-10">
            {columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-1">
                <p className="pb-2 text-base font-medium">{column.title}</p>
                {column.links.map(([label, href]) => {
                  const Anchor = href.startsWith("/#") ? Link : "a";
                  return (
                    <Anchor
                      key={label}
                      href={href}
                      rel={href.startsWith("http") ? "noopener" : undefined}
                      className="link-line py-1.5 text-base wrap-anywhere text-soft hover:text-ink active:text-deep"
                    >
                      {label}
                    </Anchor>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-x-6 text-sm text-soft">
            <p>Feito em Betim, MG</p>
            <MotionToggle />
            <p>© {site.name}</p>
          </div>
          {/* Carimbos: o único texto em mono fora dos desenhos. */}
          <p className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-soft tabular-nums">
            <span>{site.base}</span>
            <Clock />
            {/* O site é estático: o ano é o do build. */}
            <span>{new Date().getFullYear()}</span>
          </p>
        </div>
      </div>
      <div data-ascii="monument" className="h-[600px] w-full max-sm:h-[400px]">
        <AsciiCanvas
          piece="monument"
          label="Monumento da Praça Milton Campos, em Betim, em 3D feito de caracteres ASCII azuis: o contorno em vigas de aço da antiga igreja, com duas torres vazadas, a empena da nave com a cruz e a moldura da porta"
        />
      </div>
    </footer>
  );
}

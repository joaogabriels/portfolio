import Link from "next/link";

import { AsciiCanvas } from "@/components/ascii/ascii-canvas";
import { MotionToggle } from "@/components/ascii/motion-toggle";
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
      <div data-reveal className="mx-auto flex max-w-[1200px] flex-col gap-[88px] px-10 pt-10 pb-[120px] max-sm:px-5">
        <div className="flex flex-wrap justify-between gap-12">
          <div className="flex max-w-[380px] flex-[1_1_300px] flex-col gap-4">
            <p className="text-[20px] font-semibold tracking-[-0.02em]">{site.name}</p>
            <p className="text-[16px] leading-6 text-soft">
              {site.role} em Belo Horizonte. Aberto a projetos e a boas conversas.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-[72px] gap-y-10">
            {columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-1">
                <p className="pb-2 text-[14px] font-semibold">{column.title}</p>
                {column.links.map(([label, href]) => {
                  const Anchor = href.startsWith("/#") ? Link : "a";
                  return (
                    <Anchor
                      key={label}
                      href={href}
                      rel={href.startsWith("http") ? "noopener" : undefined}
                      className="py-1.5 text-[15px] wrap-anywhere text-soft"
                    >
                      {label}
                    </Anchor>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-3 text-[13px] leading-[18px] text-soft">
          <p>Desenhado com curiosidade em Minas Gerais</p>
          <MotionToggle className="-my-[13px]" />
          <p>© 2026 {site.name}. Todos os direitos reservados.</p>
        </div>
      </div>
      <div data-ascii="monument" data-ascii-id="praca" className="h-[600px] w-full max-sm:h-[400px]">
        <AsciiCanvas
          piece="monument"
          label="Monumento da Praça Milton Campos, em Betim, só em contorno ASCII azul: as duas torres com sinos, o arco central com a cruz e a porta, com pássaros voando"
          className="[mask-image:linear-gradient(180deg,rgb(0_0_0/0)_0,rgb(0_0_0/0.038)_2%,rgb(0_0_0/0.146)_4%,rgb(0_0_0/0.309)_6%,rgb(0_0_0/0.5)_8%,rgb(0_0_0/0.691)_10%,rgb(0_0_0/0.854)_12%,rgb(0_0_0/0.962)_14%,rgb(0_0_0/1)_16%)]"
        />
      </div>
    </footer>
  );
}

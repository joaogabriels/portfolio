import Image from "next/image";

import { Experiences } from "@/components/sections/experiences";
import { site } from "@/content/site";

const facts = [
  ["Base", site.base],
  ["Na área desde", site.since],
  ["Hoje", site.current],
  ["Formação", site.education],
  ["Idiomas", site.languages],
  ["Fora do trabalho", site.hobbies],
];

export function Career() {
  return (
    <section id="trajetoria" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-32 max-sm:px-5 max-sm:pt-24">
      {/* Em tela larga a apresentação fica presa à esquerda enquanto as experiências passam à direita. */}
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[5fr_7fr]">
        <div className="flex flex-col gap-8 lg:sticky lg:top-24 lg:self-start">
          <Image
            src="/joao-evangelista.jpg"
            alt="João Evangelista de braços cruzados, sorrindo"
            width={400}
            height={400}
            className="size-40 rounded-2xl object-cover"
          />
          <h2 className="text-title font-medium">Sobre mim</h2>
          <div data-reveal className="flex flex-col gap-10">
            <div className="flex max-w-[620px] flex-col gap-4">
              <p data-scrub className="text-xl leading-8">{site.summary}</p>
              {site.about.map((paragraph) => (
                <p key={paragraph} className="text-lg leading-7 text-soft">{paragraph}</p>
              ))}
            </div>
            <dl className="flex flex-col gap-3 text-base">
              {facts.map(([term, value]) => (
                <div key={term} className="grid grid-cols-[2fr_3fr] gap-4">
                  <dt className="text-soft">{term}</dt>
                  <dd className="font-medium tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <Experiences />
      </div>
    </section>
  );
}

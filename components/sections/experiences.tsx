import { AsciiCanvas } from "@/components/ascii/ascii-canvas";
import { Tags } from "@/components/tags";
import { experiences } from "@/content/site";

export function Experiences() {
  return (
    <section aria-label="Experiências" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-24 max-sm:px-5 max-sm:pt-16">
      <ol className="divide-y divide-ink/14 border-y border-ink/14">
        {experiences.map((experience, index) => (
          <li key={experience.title} data-experience className="grid gap-x-12 gap-y-4 py-16 max-sm:py-10 lg:grid-cols-[1fr_2fr]">
            <div data-ascii="numeral" data-ascii-id={index + 1} className="-ml-1 h-[160px] w-64 max-sm:h-[120px] max-sm:w-48">
              <AsciiCanvas piece="numeral" n={index + 1} />
            </div>
            <div data-reveal className="flex flex-col gap-5">
              <p className="text-[14px] font-semibold text-deep tabular-nums">{experience.period}</p>
              <h3 className="text-[clamp(28px,3.4vw,44px)] leading-[1.1] font-medium tracking-[-0.035em]">
                {experience.title}
              </h3>
              <p className="max-w-[600px] text-[19px] leading-[30px] text-pretty text-soft">{experience.text}</p>
              <Tags tags={experience.tags} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

import { SwipeHint } from "@/components/swipe-hint";
import { Tags } from "@/components/tags";
import { experiences } from "@/content/site";

// Registro com data, em ordem cronológica, no corpo de leitura da página; a última linha é o cargo atual e ganha corpo maior.
export function Experiences() {
  return (
    <section aria-label="Experiências">
      <SwipeHint list="experiencias" count={experiences.length} />
      <ol id="experiencias" className="rows swipe divide-y divide-ink/14 border-y border-ink/14">
        {experiences.map((experience, index) => {
          const [period, company] = experience.period.split(" · ");
          const current = index === experiences.length - 1;
          return (
            <li key={experience.title} data-experience className={current ? "py-12 max-sm:py-10" : "py-10 max-sm:py-8"}>
              <div data-reveal className="grid gap-x-8 gap-y-3 sm:grid-cols-[9rem_1fr]">
                <p className="flex flex-col text-base leading-7 text-soft tabular-nums max-sm:flex-row max-sm:flex-wrap max-sm:gap-x-3">
                  <span>{period}</span>
                  <span>{company}</span>
                </p>
                <div className="flex flex-col gap-3">
                  <h3 className={current ? "text-3xl font-medium tracking-[-0.02em]" : "text-xl font-medium"}>{experience.title}</h3>
                  <p className={current ? "text-xl leading-8" : "text-lg leading-7 text-soft"}>{experience.text}</p>
                  <ul className="flex list-disc flex-col gap-1.5 pl-5 text-base leading-6 text-soft marker:text-sky">
                    {experience.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <Tags tags={experience.tags} />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

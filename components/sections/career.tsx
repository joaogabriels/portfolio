import { Mark } from "@/components/mark";
import { site } from "@/content/site";

const facts = [
  ["BASE", site.base],
  ["NA ÁREA DESDE", site.since],
  ["HOJE", site.current],
];

export function Career() {
  const [front, back, infra] = site.areas.map((area) => area.toLowerCase());

  return (
    <section id="trajetoria" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-40 max-sm:px-5">
      <div data-reveal className="flex flex-col gap-8">
        <p className="text-[13px] font-bold tracking-[0.12em] text-deep">01 — TRAJETÓRIA</p>
        <h2 className="max-w-[1040px] text-[clamp(48px,6vw,88px)] leading-[1.02] font-medium tracking-[-0.045em] max-sm:text-[40px]">
          Atuo em <Mark>{front}</Mark>, <Mark>{back}</Mark> e <Mark>{infra}</Mark>.
        </h2>
        <div className="flex flex-wrap items-start gap-x-20 gap-y-8">
          <p className="flex-[1.4_1_420px] text-[22px] leading-[34px]">
            {site.summary} Abaixo, a história desde o começo.
          </p>
          <dl className="grid flex-[1_1_300px] grid-cols-2 gap-x-8 gap-y-7">
            {facts.map(([term, value]) => (
              <div key={term} className="flex flex-col gap-2">
                <dt className="text-[12px] font-bold tracking-[0.12em] text-soft">{term}</dt>
                <dd className="text-[18px] leading-[26px] font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

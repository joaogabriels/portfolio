import { Tags } from "@/components/tags";
import { services } from "@/content/site";

export function Services() {
  return (
    <section id="servicos" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-[200px] max-sm:px-5 max-sm:pt-32">
      <div data-reveal className="flex flex-col gap-14">
        <div className="flex flex-col gap-6">
          <p className="text-[13px] font-bold tracking-[0.12em] text-deep">02 — SERVIÇOS</p>
          <h2 className="text-[clamp(48px,6vw,88px)] leading-[1.02] font-medium tracking-[-0.045em] max-sm:text-[40px]">
            O que eu faço
          </h2>
        </div>
        <div className="divide-y divide-ink/14 border-y border-ink/14">
          {services.map((service, index) => (
            <details key={service.title} name="servicos" open={index === 0} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-8 max-sm:py-6 [&::-webkit-details-marker]:hidden">
                <h3 className="text-[clamp(24px,3vw,36px)] leading-[1.15] font-medium tracking-[-0.03em]">{service.title}</h3>
                {/* + quando fechado, − quando aberto */}
                <span
                  aria-hidden="true"
                  className="relative size-4 shrink-0 before:absolute before:inset-x-0 before:top-[7px] before:h-0.5 before:bg-ink after:absolute after:inset-y-0 after:left-[7px] after:w-0.5 after:bg-ink group-open:after:hidden"
                />
              </summary>
              <div className="grid gap-x-12 gap-y-6 pb-10 lg:grid-cols-[1fr_2fr]">
                <p className="max-w-[560px] text-[17px] leading-7 text-pretty text-soft">{service.text}</p>
                <Tags tags={service.tags} />
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

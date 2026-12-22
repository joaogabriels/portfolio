import { recommendations } from "@/content/site";

export function Recommendations() {
  return (
    <section id="recomendacoes" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-[200px] max-sm:px-5 max-sm:pt-32">
      <div data-reveal className="flex flex-col gap-14">
        <div className="flex flex-col gap-6">
          <p className="text-[13px] font-bold tracking-[0.12em] text-deep">04 — RECOMENDAÇÕES</p>
          <h2 className="text-[clamp(48px,6vw,88px)] leading-[1.02] font-medium tracking-[-0.045em] max-sm:text-[40px]">
            Quem já trabalhou comigo
          </h2>
        </div>
        {/* Cartão de vidro do depoimento na referência visual. */}
        <div className="divide-y divide-ink/14 rounded-[28px] bg-white/60 p-12 shadow-[0_40px_80px_-48px_rgba(0,105,180,0.45)] backdrop-blur-[18px] backdrop-saturate-[130%] max-sm:p-6">
          {recommendations.map(({ name, role, relation, text }) => (
            <figure key={name} className="grid gap-x-12 gap-y-6 py-12 first:pt-0 last:pb-0 max-sm:py-8 lg:grid-cols-[1fr_2fr]">
              <figcaption className="flex flex-col gap-1 text-[15px] leading-[22px] text-soft">
                <span className="text-[20px] leading-[26px] font-semibold text-ink">{name}</span>
                <span>{role}</span>
                <span>{relation}</span>
              </figcaption>
              <blockquote className="flex flex-col gap-5 text-[clamp(20px,1.7vw,23px)] leading-[1.45] font-medium tracking-[-0.02em] text-pretty max-sm:text-[18px]">
                {text.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </blockquote>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

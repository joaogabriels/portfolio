import { Testimonials } from "@/components/testimonials";

export function Recommendations() {
  return (
    <section id="recomendacoes" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-40 max-sm:px-5 max-sm:pt-24">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-title font-medium">Quem já trabalhou comigo</h2>
        <Testimonials />
      </div>
    </section>
  );
}

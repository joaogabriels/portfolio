import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { site } from "@/content/site";

export function Contact() {
  return (
    <section id="contato" className="relative z-[1] mx-auto max-w-[1200px] px-10 pt-40 pb-24 max-sm:px-5 max-sm:pt-28 max-sm:pb-20">
      <div className="flex flex-col items-center text-center">
        <h2 className="text-title font-medium">
          Tem um <span className="text-deep">projeto</span> em mente?
        </h2>
        <div data-reveal className="flex flex-col items-center">
          <p className="mt-4 max-w-[480px] text-xl leading-8 wrap-anywhere text-soft">
            Pode mandar a ideia ainda crua. Respondo pelo {site.email}.
          </p>
          {/* O único botão com atração pelo cursor (components/scroll-motion.tsx). */}
          <Button asChild data-magnetic className="mt-8">
            <a href={`mailto:${site.email}`}>
              Vamos conversar
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}

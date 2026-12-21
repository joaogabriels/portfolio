import { PageShell } from "@/components/page-shell";
import { ScrollMotion } from "@/components/scroll-motion";
import { Career } from "@/components/sections/career";
import { Chapters } from "@/components/sections/chapters";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Proof } from "@/components/sections/proof";

export default function Home() {
  return (
    <PageShell>
      <Hero />
      <Career />
      <Chapters />
      <Proof />
      <Contact />
      <ScrollMotion />
    </PageShell>
  );
}

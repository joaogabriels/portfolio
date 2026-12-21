import { Career } from "@/components/sections/career";
import { Chapters } from "@/components/sections/chapters";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/sections/footer";
import { Header } from "@/components/sections/header";
import { Hero } from "@/components/sections/hero";
import { Proof } from "@/components/sections/proof";

export default function Home() {
  return (
    <div className="page-glow relative min-h-screen overflow-clip">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20 focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:font-semibold"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">
        <Hero />
        <Career />
        <Chapters />
        <Proof />
        <Contact />
      </main>
      <Footer />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] bg-[url(/grain.webp)] opacity-22 mix-blend-multiply"
      />
    </div>
  );
}

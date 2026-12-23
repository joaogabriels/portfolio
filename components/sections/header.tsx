import Link from "next/link";

import { Button } from "@/components/ui/button";

const links = [
  ["Início", "/#inicio"],
  ["Sobre", "/#trajetoria"],
  ["Serviços", "/#servicos"],
  ["Projetos", "/#projetos"],
];

export function Header() {
  return (
    <header className="relative z-[2] mx-auto flex h-24 max-w-[1200px] items-center justify-between gap-6 px-10 max-sm:h-20 max-sm:gap-2 max-sm:px-5">
      {/* Em tela estreita fica só o Início: as outras seções estão a uma rolagem. */}
      <nav aria-label="Principal" className="flex items-center rounded-full border border-ink/14 bg-ground/70 p-1 backdrop-blur-sm">
        {links.map(([label, href], index) => (
          <Link
            key={href}
            href={href}
            className={`flex min-h-11 items-center rounded-full px-4 text-base text-soft transition-colors hover:bg-mist hover:text-ink active:text-deep ${index ? "max-sm:hidden" : ""}`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Button asChild variant="outline" className="h-11 bg-ground/70 px-5 backdrop-blur-sm max-sm:text-sm">
        <a href="#contato">Vamos conversar</a>
      </Button>
    </header>
  );
}

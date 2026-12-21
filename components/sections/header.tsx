import Link from "next/link";

import { Button } from "@/components/ui/button";
import { site } from "@/content/site";

const navLink = "px-3.5 py-3 text-[15px] font-medium text-soft max-sm:hidden";

export function Header() {
  return (
    <header className="relative z-[2] mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-10 py-8 max-sm:gap-2 max-sm:px-5">
      <Link href="/#inicio" className="flex items-center gap-3 max-sm:gap-2">
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 32 32" fill="none">
          <path d="M16 2 28 9v14l-12 7-12-7V9z" fill="#ddf0fd" />
          <path d="M16 2 28 9 16 16z" fill="#0e96f9" />
          <path d="M4 9l12 7v14L4 23z" fill="#0069b4" />
          <path d="M28 9 16 16v14l12-7z" fill="#05263d" />
        </svg>
        <span className="text-[17px] font-semibold tracking-[-0.02em] whitespace-nowrap max-sm:text-[15px]">
          {site.name}
        </span>
      </Link>
      <nav aria-label="Principal" className="flex items-center gap-2">
        <Link href="/#trajetoria" className={navLink}>Trajetória</Link>
        <Link href="/#projetos" className={navLink}>Projetos</Link>
        <Button asChild variant="pill" className="ml-4 max-sm:ml-0 max-sm:h-11 max-sm:px-4 max-sm:text-sm">
          <a href="#contato">Vamos conversar</a>
        </Button>
      </nav>
    </header>
  );
}

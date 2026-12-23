"use client";

import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  ViewTransition,
} from "react";

import { ProjectCover } from "@/components/project-cover";
import { ProjectFacts } from "@/components/project-facts";
import { Metrics, Shots } from "@/components/shots";
import { Button } from "@/components/ui/button";
import { projects } from "@/content/site";
import { DUR, EASE, still } from "@/lib/motion";
import { cn } from "@/lib/utils";

// Onde cada peça estava antes da troca de layout, em coordenadas da página.
type Box = { x: number; y: number; w: number; h: number };
type Gsap = typeof import("gsap").gsap;
// moving: o cartão que abre ou fecha. leaving: ao trocar de projeto, o que estava aberto e volta ao seu lugar.
type Flight = {
  gsap: Gsap;
  from: Map<HTMLElement, Box>;
  faded: HTMLElement[];
  moving: HTMLElement;
  leaving: HTMLElement | null;
};

const box = (el: HTMLElement): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
};

// Molduras, capas e textos da lista, e o que vem depois dela na página, que sobe ou desce junto.
const pieces = (list: HTMLElement) => [
  ...list.querySelectorAll<HTMLElement>("[data-fly]"),
  ...document.querySelectorAll<HTMLElement>(
    "#projetos ~ section, main ~ footer",
  ),
];

const FADE = 120;

let loading: Promise<Gsap> | undefined;
const load = () => (loading ??= import("gsap").then((module) => module.gsap));

// Durante o voo o anel de foco, que já está no lugar novo, some, e os desenhos esperam parados (lib/ascii/engine.ts).
const flying = (on: boolean) => {
  if (on === "flying" in document.documentElement.dataset) return;
  if (on) document.documentElement.dataset.flying = "";
  else delete document.documentElement.dataset.flying;
  document.dispatchEvent(new Event("motionchange"));
};

const subscribe = () => () => {};

export function ProjectList() {
  const [open, setOpen] = useState<string | null>(null);
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  // No toque o cartão é só o link para a página do projeto: abrir no lugar move a lista sob o dedo.
  const inPlace = useSyncExternalStore(subscribe, () => !matchMedia("(pointer: coarse)").matches, () => false);
  const list = useRef<HTMLUListElement>(null);
  const flight = useRef<Flight | null>(null);
  const last = useRef<string | null>(null);
  const busy = useRef(false);
  const quiet = useRef(false);
  // A prévia: uma janela com a tela do projeto, que segue o ponteiro sobre o cartão fechado.
  const [peek, setPeek] = useState<string | null>(null);
  const float = useRef<HTMLDivElement>(null);
  const follow = (event: React.PointerEvent<HTMLUListElement>) => {
    const el = float.current;
    if (!el || event.pointerType !== "mouse" || still()) return; // parado, as telas aparecem só ao abrir o cartão
    const slug =
      (event.target as Element).closest<HTMLElement>("li[data-project]")
        ?.dataset.project ?? null;
    const next = slug && slug !== open && !busy.current ? slug : null;
    if (next !== peek) setPeek(next);
    // À direita e abaixo do ponteiro; perto da borda, passa para o outro lado.
    const { offsetWidth: w, offsetHeight: h } = el;
    const x =
      event.clientX + 28 + w > innerWidth
        ? event.clientX - 28 - w
        : event.clientX + 28;
    const y = Math.min(
      Math.max(event.clientY - h / 2, 12),
      innerHeight - h - 12,
    );
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  // pointer: aberto com mouse ou toque. O foco vai para o lugar novo do mesmo jeito, mas sem anel.
  const toggle = async (slug: string, pointer: boolean) => {
    const ul = list.current;
    if (busy.current || !ul) return;
    const next = slug === open ? null : slug;
    quiet.current = pointer;
    setPeek(null);
    // O foco sai dos detalhes antes de eles sumirem: senão o React o devolve no meio da troca, e isso força o layout.
    const card = open
      ? ul.querySelector<HTMLElement>(`a[aria-controls='detalhes-${open}']`)
      : null;
    if (
      card &&
      document.activeElement !== card &&
      card.closest("li")?.contains(document.activeElement)
    )
      card.focus({ preventScroll: true });
    if (!still()) {
      busy.current = true;
      try {
        const gsap = await load();
        const item = (name: string | null) =>
          name
            ? ul.querySelector<HTMLElement>(`li[data-project='${name}']`)
            : null;
        // Só molduras e capas viajam. O texto dos cartões se funde, porque muda de corpo e de quebra de linha.
        // Abrir ou fechar: os outros cartões também se fundem, porque o caminho deles cruzaria o do que viaja.
        // Trocar de projeto: o que estava aberto volta ao seu lugar enquanto o novo sai do dele.
        const moving = item(next ?? open)!;
        const leaving = open && next ? item(open)! : null;
        const texts = (li: HTMLElement) => [
          ...li.querySelectorAll<HTMLElement>("[data-text], [role='region']"),
        ];
        const faded = leaving
          ? [...texts(leaving), ...texts(moving)]
          : [...ul.querySelectorAll<HTMLElement>(":scope > li")]
              .filter((li) => li !== moving)
              .concat(texts(moving));
        const all = pieces(ul);
        // Mede antes de escrever qualquer estilo: o layout ainda está limpo e a leitura não custa nada.
        const from = new Map(all.map((el) => [el, box(el)]));
        flying(true);
        // As camadas são criadas agora, enquanto o texto some, e não no quadro da troca.
        for (const el of all) el.style.willChange = "transform";
        // A fusão é uma transição em CSS: o GSAP leria o estilo calculado de cada elemento.
        for (const el of faded)
          Object.assign(el.style, {
            transition: `opacity ${FADE}ms linear`,
            opacity: "0",
          });
        await new Promise((resolve) => setTimeout(resolve, FADE));
        flight.current = { gsap, faded, from, moving, leaving };
      } catch {
        flying(false); // sem o GSAP a troca acontece parada
      }
      busy.current = false;
    }
    last.current = open;
    setOpen(next);
  };

  // A troca de layout já aconteceu; cada peça volta para onde estava e viaja até o lugar novo, só com transform.
  useLayoutEffect(() => {
    const ul = list.current;
    const moved = flight.current;
    flight.current = null;
    if (!ul || (!open && !last.current)) return;
    const all = pieces(ul);
    const panel = open ? document.getElementById(`detalhes-${open}`) : null;
    const focus =
      panel ??
      ul.querySelector<HTMLElement>(
        `a[aria-controls='detalhes-${last.current}']`,
      );
    const item = focus?.closest("li");
    const done = () => void document.dispatchEvent(new Event("layoutchange")); // a rolagem mede a página de novo
    const land = () => {
      if (!focus) return;
      focus.focus({ preventScroll: true });
      if (!quiet.current) return;
      // Com mouse ou toque o foco muda de lugar sem anel (app/globals.css); o teclado continua com ele.
      focus.dataset.pointer = "";
      focus.addEventListener("blur", () => delete focus.dataset.pointer, {
        once: true,
      });
    };
    if (!moved) {
      for (const el of [
        ...all,
        ...ul.querySelectorAll<HTMLElement>(
          ":scope > li, [data-text], [role='region']",
        ),
      ])
        el.removeAttribute("style");
      land();
      item?.scrollIntoView({ block: "nearest", behavior: "instant" });
      return done();
    }
    const { gsap, from, faded, moving, leaving } = moved;
    flying(true);
    // Escritas, depois leituras, depois escritas: o layout é calculado uma vez só.
    for (const el of all) el.style.transform = "";
    for (const el of ul.querySelectorAll<HTMLElement>(
      ":scope > li, [data-text], [role='region']",
    ))
      if (!faded.includes(el)) el.removeAttribute("style");
    const moves = all.flatMap((el) => {
      const a = from.get(el);
      if (!a || faded.some((gone) => gone.contains(el))) return []; // o que se fundiu não viaja
      const b = box(el);
      if (!b.w) return [];
      // A capa cresce por igual; a moldura acompanha largura e altura; texto e seções só se deslocam.
      const sx = el.dataset.fly === "move" || !el.dataset.fly ? 1 : a.w / b.w;
      const sy = el.dataset.fly === "frame" ? a.h / b.h : sx;
      const group = moving.contains(el)
        ? ("in" as const)
        : leaving?.contains(el)
          ? ("out" as const)
          : ("rest" as const);
      const move = {
        el,
        group,
        x: a.x - b.x,
        y: a.y - b.y,
        sx: sx - 1,
        sy: sy - 1,
      };
      return Math.abs(move.x) < 0.5 &&
        Math.abs(move.y) < 0.5 &&
        Math.abs(move.sx) < 0.005 &&
        Math.abs(move.sy) < 0.005
        ? []
        : [move];
    });
    // O que se fundiu reaparece no lugar novo; os detalhes entram por último.
    const entering = [...new Set([...faded, ...(panel ? [panel] : [])])]
      .filter((el) => !el.hidden)
      .map((el) => ({ el, v: 0 }));
    // Uma linha do tempo conduz tudo e só escreve estilos: cada grupo vai de 1 (onde estava) a 0 (o lugar novo), v de 0 a 1.
    const flown = { in: 1, out: 1, rest: 1 };
    const place = () => {
      for (const { el, group, x, y, sx, sy } of moves) {
        const k = flown[group];
        el.style.transform = `translate3d(${x * k}px, ${y * k}px, 0) scale(${1 + sx * k}, ${1 + sy * k})`;
      }
      for (const { el, v } of entering)
        Object.assign(el.style, {
          opacity: `${v}`,
          transform: `translate3d(0, ${12 * (1 - v)}px, 0)`,
        });
    };
    for (const { el } of moves) el.style.transformOrigin = "0 0";
    for (const { el } of entering) el.style.transition = "none";
    // Quem sai do lugar passa por cima; ao fechar, o cartão que volta passa por baixo dos que reaparecem.
    const closing = !open;
    Object.assign(moving.style, {
      position: "relative",
      zIndex: closing ? "0" : "2",
    });
    for (const li of [
      leaving,
      ...(closing ? faded.filter((el) => el.tagName === "LI") : []),
    ])
      if (li) Object.assign(li.style, { position: "relative", zIndex: "1" });
    // Ao trocar, as duas molduras ficam opacas: uma passa por baixo da outra sem aparecer através dela.
    if (leaving)
      for (const li of [moving, leaving])
        li.querySelector<HTMLElement>(
          "[data-fly='frame']",
        )!.style.backgroundColor = "var(--color-ground)";
    place();
    // O foco e a rolagem ficam para o quadro seguinte: os dois forçam layout, e este quadro já tem a troca.
    const settle = requestAnimationFrame(() => {
      land();
      item?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    const reset = () => {
      for (const el of [
        ...all,
        ...faded,
        moving,
        ...(leaving ? [leaving] : []),
      ])
        el.removeAttribute("style");
      flying(false);
    };
    const timeline = gsap.timeline({
      defaults: { duration: DUR.slow, ease: EASE },
      onUpdate: place,
      onComplete: () => {
        reset();
        done();
      },
    });
    // Ao trocar, o que estava aberto parte primeiro e o novo logo depois, por cima: os dois não se atravessam parados.
    timeline.to(flown, { out: 0, rest: 0 }, 0);
    timeline.to(flown, { in: 0 }, leaving ? 0.14 : 0);
    // Ao fechar, os outros só reaparecem depois que o cartão saiu de cima do lugar deles.
    timeline.to(
      entering,
      { v: 1, duration: DUR.base, stagger: 0.06 },
      closing ? 0.3 : leaving ? 0.26 : 0.12,
    );
    return () => {
      cancelAnimationFrame(settle);
      timeline.kill();
      flying(false);
    };
  }, [open]);

  return (
    // Fechados, três quadrados lado a lado. Aberto, um cartão toma a linha de cima, com a capa numa moldura quadrada
    // maior, e os outros dois ficam lado a lado abaixo.
    <>
      <ul
        ref={list}
        onPointerMove={follow}
        onPointerLeave={() => setPeek(null)}
        onPointerEnter={() => void load().catch(() => {})}
        onFocus={() => void load().catch(() => {})}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) void toggle(open, false);
        }}
        className="grid gap-x-8 gap-y-10 sm:grid-cols-6"
      >
        {projects.map((project) => {
          const expanded = open === project.slug;
          const id = `detalhes-${project.slug}`;
          return (
            <li
              key={project.slug}
              data-project={project.slug}
              className={cn(
                "group/item scroll-my-8",
                expanded
                  ? "grid gap-y-6 sm:order-first sm:col-span-6 lg:grid-cols-subgrid lg:grid-rows-[auto_1fr_auto]"
                  : "flex",
                !open && "sm:col-span-2",
                open && !expanded && "sm:col-span-3",
              )}
            >
              <Link
                href={`/projetos/${project.slug}`}
                // Sem JavaScript é um link para a página; com ele, abre e fecha os detalhes aqui mesmo.
                aria-expanded={inPlace ? expanded : undefined}
                aria-controls={inPlace ? id : undefined}
                onClick={(event) => {
                  if (
                    !inPlace ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return;
                  event.preventDefault();
                  void toggle(project.slug, event.detail > 0); // detail 0: ativado pelo teclado
                }}
                className={cn(
                  "group w-full rounded-xl",
                  expanded
                    ? "grid gap-y-6 lg:col-span-6 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:grid-cols-subgrid lg:grid-rows-subgrid"
                    : "flex flex-col gap-4",
                )}
              >
                {/* Aberta, a moldura é quadrada, quase o tamanho da moldura em destaque: a capa não encolhe ao abrir. */}
                <div
                  className={cn(
                    "relative flex items-center justify-center p-4",
                    expanded
                      ? "self-start lg:col-span-4 lg:row-span-2 lg:aspect-square"
                      : "aspect-square",
                  )}
                >
                  {/* Moldura e capa têm os mesmos nomes da página do projeto: indo para lá, viajam. O título se funde. */}
                  <ViewTransition
                    name={`moldura-${project.slug}`}
                    share="morph"
                    default="none"
                  >
                    <span
                      data-fly="frame"
                      className="absolute inset-0 rounded-xl border border-ink/14 transition-colors group-hover:border-deep group-hover:bg-mist/50 group-focus-visible:border-deep group-active:border-ink"
                    />
                  </ViewTransition>
                  <div data-fly="size" className="relative w-full">
                    <ViewTransition
                      name={`capa-${project.slug}`}
                      share="morph"
                      default="none"
                    >
                      {/* O título logo ao lado já nomeia o projeto. */}
                      <ProjectCover
                        project={project}
                        alt=""
                        sizes="(min-width: 1024px) 740px, 100vw"
                      />
                    </ViewTransition>
                  </div>
                </div>
                <div
                  data-fly="move"
                  data-text
                  className={cn(
                    "flex flex-col",
                    expanded ? "gap-3 lg:col-span-2" : "gap-1",
                  )}
                >
                  <h3
                    className={cn(
                      "font-medium transition-colors group-hover:text-deep group-focus-visible:text-deep",
                      expanded ? "text-3xl tracking-[-0.02em]" : "text-xl",
                    )}
                  >
                    {project.title}
                  </h3>
                  <p
                    className={cn(
                      "text-soft",
                      expanded ? "text-lg leading-7" : "text-base",
                    )}
                  >
                    {project.summary}
                  </p>
                </div>
              </Link>
              <div
                id={id}
                role="region"
                aria-label={`Detalhes de ${project.title}`}
                tabIndex={-1}
                hidden={!expanded}
                className="flex flex-col gap-8 rounded-lg lg:col-span-2 lg:col-start-5 lg:row-start-2"
              >
                <ProjectFacts project={project} compact />
                <Button
                  className="self-start"
                  onClick={(event) =>
                    void toggle(project.slug, event.detail > 0)
                  }
                >
                  <X aria-hidden="true" />
                  Fechar
                </Button>
              </div>
              {/* Números e telas ocupam a largura toda, abaixo da capa e dos detalhes. */}
              {(project.metrics.length > 0 || project.shots.length > 0) && (
                <div
                  data-text
                  hidden={!expanded}
                  className="flex min-w-0 flex-col gap-8 lg:col-span-6 lg:row-start-3"
                >
                  {project.metrics.length > 0 && (
                    <Metrics metrics={project.metrics} />
                  )}
                  {project.shots.length > 0 && <Shots shots={project.shots} />}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {/* Só com mouse: no toque não há ponteiro parado, e as telas aparecem ao abrir o cartão. */}
      {hydrated && (
        <div
          ref={float}
          aria-hidden="true"
          className={cn(
            "pointer-events-none fixed top-0 left-0 z-50 transition-[opacity,scale,translate] duration-300 ease-out will-change-transform motion-reduce:transition-none max-sm:hidden",
            peek ? "scale-100 opacity-100" : "scale-95 opacity-0",
          )}
        >
          <div className="relative size-[420px]">
            {projects.map(({ slug, shots: [shot] }) =>
              shot ? (
                <div
                  key={slug}
                  className={cn(
                    "absolute top-1/2 left-0 -translate-y-1/2 overflow-hidden border border-ink/14 bg-ground shadow-[0_30px_70px_-30px_rgb(5_38_61/0.55)] transition-[opacity,filter] duration-300 ease-out motion-reduce:transition-none",
                    shot.phone
                      ? "w-[194px] rounded-[26px]"
                      : "w-[420px] rounded-2xl",
                    slug === peek ? "opacity-100 blur-0" : "opacity-0 blur-md",
                  )}
                >
                  <Image
                    src={shot.src}
                    alt=""
                    width={shot.phone ? 780 : 2400}
                    height={shot.phone ? 1688 : 1500}
                    sizes={shot.phone ? "194px" : "420px"}
                    loading="eager"
                  />
                </div>
              ) : null,
            )}
          </div>
        </div>
      )}
    </>
  );
}

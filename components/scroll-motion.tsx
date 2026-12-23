"use client";

// Porte de frame e renderVals em docs/design/reference/index.html.
// O layout preso (sticky) é só CSS, na variante "cine"; aqui fica o que depende da rolagem e as entradas.
import { useEffect } from "react";

import { DUR, EASE, STAGGER } from "@/lib/motion";

const MOTION = "(prefers-reduced-motion: no-preference)";
const QUERY = "(min-width: 861px) and (prefers-reduced-motion: no-preference)";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const pinned = (r: DOMRect) => clamp(-r.top / Math.max(1, r.height - innerHeight));

function css(el: HTMLElement | null, style: Partial<CSSStyleDeclaration>) {
  if (el) Object.assign(el.style, style);
}

const CLEAR = { opacity: "", transform: "", clipPath: "", pointerEvents: "" };

// O motor chega junto com o GSAP, para não entrar no JavaScript inicial.
function animate({ handleOf, smoothstep }: typeof import("@/lib/ascii/engine"), triggers: typeof ScrollTrigger) {
  const progress = (el: Element | null, p: number) => {
    const canvas = el?.querySelector<HTMLCanvasElement>(":scope > canvas, [data-fly] canvas, [data-draw] canvas");
    if (canvas) handleOf(canvas)?.setProgress(p);
  };
  const root = document.documentElement;
  const all = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  const text = document.querySelector<HTMLElement>("[data-hero-text]");
  const sphere = document.querySelector<HTMLElement>("[data-hero] [data-ascii='sphere']");
  const ball = sphere?.querySelector<HTMLCanvasElement>(":scope > canvas") ?? null;
  const light = sphere?.querySelector<HTMLElement>(".hero-light") ?? null;
  const onScreen = (r: DOMRect) => r.top < innerHeight && r.bottom > 0;
  // Desenho revelado pela rolagem; o que já está na tela e incompleto fica como está até sair dela.
  const drawing = (el: Element, progressOf: (r: DOMRect) => number) => {
    const box = el.getBoundingClientRect();
    let held = onScreen(box) && progressOf(box) < 1;
    return () => {
      const r = el.getBoundingClientRect();
      held &&= onScreen(r);
      if (!held) progress(el, progressOf(r));
    };
  };
  const drawings = all("[data-ascii='monument']").map((el) => drawing(el, (r) => clamp((innerHeight - r.top) / (r.height * 0.9))));

  const frame = () => {
    if (hero && sphere) {
      const p = pinned(hero.getBoundingClientRect());
      const burst = smoothstep(0.12, 0.85, p);
      const opacity = (1 - smoothstep(0.02, 0.3, p)).toFixed(3);
      css(text, {
        transform: `translateY(${(-smoothstep(0, 0.35, p) * 140).toFixed(1)}px)`,
        opacity,
        pointerEvents: opacity === "0.000" ? "none" : "", // invisível não pode cobrir a esfera com links
      });
      // A esfera sai da metade direita e se abre no centro da tela.
      const box = sphere.getBoundingClientRect();
      const shift = root.clientWidth / 2 - (box.left + box.width / 2);
      // A luz vai junto com a esfera.
      css(light, { transform: `translateX(${(smoothstep(0, 0.4, p) * shift).toFixed(1)}px)` });
      css(ball, {
        transform: `translateX(${(smoothstep(0, 0.4, p) * shift).toFixed(1)}px) scale(${(1 + burst * 1.6).toFixed(3)})`,
        // Não some de todo: as facetas saem com a página, sem deixar uma tela vazia antes da trajetória.
        opacity: (1 - 0.65 * smoothstep(0.72, 1, p)).toFixed(3),
      });
      progress(sphere, p);
    }
    for (const draw of drawings) draw();
  };

  const trigger = triggers.create({ start: 0, end: "max", onUpdate: frame, onRefresh: frame });
  document.addEventListener("asciimount", frame); // peça montada depois pega a posição atual
  frame();

  return () => {
    trigger.kill();
    document.removeEventListener("asciimount", frame);
    css(text, CLEAR);
    css(ball, CLEAR);
    css(light, CLEAR);
    progress(sphere, 0);
    for (const el of all("[data-ascii='monument']")) progress(el, 1);
  };
}

type Tools = { gsap: typeof gsap; triggers: typeof ScrollTrigger; Split: typeof SplitText };

// Entradas, títulos, a frase da trajetória e o botão do contato. Vale em qualquer largura; "Pausar animações" desfaz tudo.
// arriving: a página veio de outra por navegação no cliente, e não de uma carga direta.
function reveals({ gsap, triggers, Split }: Tools, arriving: boolean) {
  const root = document.documentElement;
  const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
  const below = (el: Element) => el.getBoundingClientRect().top >= innerHeight;
  const undo: (() => void)[] = [];

  // Só se esconde o que está abaixo da tela; o que ficou para trás num salto também é revelado.
  const blocks = all("[data-reveal]");
  // Vindo de outra página, as linhas já na tela entram em sequência depois que a capa pousa.
  let wait = arriving ? DUR.base : 0;
  const reveal = new IntersectionObserver(
    (entries) => {
      let order = 0;
      const base = wait;
      wait = 0;
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting) continue;
        const el = target as HTMLElement;
        // Os que chegam juntos à tela entram em sequência.
        el.style.transitionDelay = boundingClientRect.top > 0 ? `${base + order++ * STAGGER}s` : "";
        el.dataset.reveal = "shown";
        // Terminada a entrada, o bloco fica sem transição: quem o mover depois (projeto aberto) não é amortecido.
        const settled = (event: TransitionEvent) => {
          if (event.target !== el) return;
          el.removeEventListener("transitionend", settled);
          el.dataset.reveal = "";
        };
        el.addEventListener("transitionend", settled);
        reveal.unobserve(el);
      }
    },
    { rootMargin: "100000px 0px -12% 0px" },
  );
  for (const el of blocks) {
    if (!arriving && !below(el)) continue;
    el.dataset.reveal = "hidden";
    reveal.observe(el);
  }
  undo.push(() => {
    reveal.disconnect();
    for (const el of blocks) {
      el.dataset.reveal = "";
      el.style.transitionDelay = "";
    }
  });

  // Títulos: as linhas sobem de trás de uma máscara. O texto continua no elemento (aria-label) e a divisão é desfeita no fim.
  const lines = (heading: HTMLElement, vars: (self: SplitText) => gsap.core.Animation) => {
    const split = Split.create(heading, { type: "lines", mask: "lines", linesClass: "line", autoSplit: true, onSplit: vars });
    undo.push(() => split.revert());
    return split;
  };
  const rise = { yPercent: 115, duration: DUR.slow, ease: EASE, stagger: STAGGER };
  for (const heading of all("main h2").filter(below)) {
    lines(heading, (self) =>
      gsap.from(self.lines, { ...rise, scrollTrigger: { trigger: heading, start: "top 88%", once: true }, onComplete: () => void self.revert() }),
    );
  }

  // A abertura entrega a tela ao título do topo: ele e o texto abaixo entram quando ela sai.
  const title = document.querySelector<HTMLElement>("[data-hero] h1");
  if (title && root.classList.contains("intro")) {
    const rest = [...title.parentElement!.children].filter((el) => el !== title);
    let entrance: gsap.core.Timeline | undefined;
    lines(title, (self) => {
      entrance = gsap
        .timeline({ paused: root.classList.contains("intro"), onComplete: () => void self.revert() })
        .from(self.lines, rise)
        .from(rest, { opacity: 0, y: 16, duration: DUR.base, ease: EASE, stagger: STAGGER }, 0.15);
      return entrance;
    });
    const ended = new MutationObserver(() => {
      if (root.classList.contains("intro")) return;
      ended.disconnect();
      entrance?.play();
    });
    ended.observe(root, { attributeFilter: ["class"] });
    undo.push(() => ended.disconnect());
  }

  // Uma frase só vai do cinza à tinta, palavra por palavra, com a rolagem.
  const statement = document.querySelector<HTMLElement>("[data-scrub]");
  if (statement && below(statement)) {
    const split = Split.create(statement, { type: "words", aria: "none" });
    // O estado baixo é a cor soft, que já tem contraste AA; opacidade deixaria o texto ilegível no meio do caminho.
    const scrub = gsap.fromTo(
      split.words,
      { color: "#345c79" },
      { color: "#05263d", ease: "none", stagger: 0.1, scrollTrigger: { trigger: statement, start: "top 85%", end: "top 40%", scrub: true } },
    );
    undo.push(() => {
      scrub.scrollTrigger?.kill();
      scrub.kill();
      split.revert();
    });
  }

  // O botão do contato puxa de leve para o cursor.
  const button = document.querySelector<HTMLElement>("[data-magnetic]");
  if (button && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const to = { duration: DUR.base, ease: EASE };
    const x = gsap.quickTo(button, "x", to);
    const y = gsap.quickTo(button, "y", to);
    const move = (event: PointerEvent) => {
      const r = button.getBoundingClientRect();
      // O retângulo já inclui o deslocamento atual.
      x((event.clientX - (r.left - Number(gsap.getProperty(button, "x")) + r.width / 2)) * 0.18);
      y((event.clientY - (r.top - Number(gsap.getProperty(button, "y")) + r.height / 2)) * 0.18);
    };
    const leave = () => {
      x(0);
      y(0);
    };
    button.addEventListener("pointermove", move);
    button.addEventListener("pointerleave", leave);
    undo.push(() => {
      button.removeEventListener("pointermove", move);
      button.removeEventListener("pointerleave", leave);
      gsap.killTweensOf(button);
      gsap.set(button, { clearProps: "transform" });
    });
  }

  // Fontes e projeto aberto ou fechado mudam a altura da página.
  // refresh(true) espera a rolagem parar: o imediato cortaria a rolagem suave até uma âncora.
  const measure = () => triggers.refresh(true);
  document.fonts.ready.then(measure).catch(() => {});
  document.addEventListener("layoutchange", measure);

  // Uma medição que cai logo depois do clique numa âncora interrompe a rolagem suave antes de ela começar; ao fim da
  // medição a página retoma o caminho. O alvo vale por 1,5 s, o bastante para a rolagem chegar.
  let target: HTMLElement | null = null;
  let forget = 0;
  const aim = (event: MouseEvent) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href*='#']");
    if (!link?.hash || link.pathname !== location.pathname) return;
    target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    clearTimeout(forget);
    forget = window.setTimeout(() => (target = null), 1500);
  };
  const resume = () => target?.scrollIntoView();
  document.addEventListener("click", aim);
  triggers.addEventListener("refresh", resume);

  const stop = () => {
    for (const fn of undo.splice(0)) fn();
  };
  const paused = () => {
    if (root.dataset.motion === "paused") stop();
  };
  document.addEventListener("motionchange", paused);
  root.dataset.scroll = "ready";

  return () => {
    stop();
    document.removeEventListener("layoutchange", measure);
    document.removeEventListener("motionchange", paused);
    document.removeEventListener("click", aim);
    triggers.removeEventListener("refresh", resume);
    clearTimeout(forget);
    delete root.dataset.scroll;
  };
}

let mounts = 0;

export function ScrollMotion() {
  useEffect(() => {
    let arriving = mounts++ > 0;
    let cancelled = false;
    let media: { revert(): void } | undefined;
    const load = async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }, engine] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("gsap/SplitText"),
        import("@/lib/ascii/engine"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      const matched = gsap.matchMedia();
      matched.add(QUERY, () => animate(engine, ScrollTrigger));
      matched.add(MOTION, () => {
        const first = arriving;
        arriving = false;
        return reveals({ gsap, triggers: ScrollTrigger, Split: SplitText }, first);
      });
      media = matched;
    };
    // Sem o chunk a página fica como sem animação, sem os trechos presos.
    const start = () => void load().catch(() => document.documentElement.classList.remove("motion"));
    // Sob a abertura a carga é imediata, para o título entrar quando ela sair. O Safari não tem requestIdleCallback.
    // Vindo de outra página também: as linhas se escondem antes de a transição mostrá-las.
    const wait = arriving || document.documentElement.classList.contains("intro") ? 0 : 200;
    const idle = wait && typeof requestIdleCallback === "function" ? requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, wait);
    return () => {
      cancelled = true;
      window.cancelIdleCallback?.(idle);
      clearTimeout(idle);
      media?.revert();
    };
  }, []);

  return null;
}

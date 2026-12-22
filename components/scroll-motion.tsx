"use client";

// Porte de frame e renderVals em docs/design/reference/index.html.
// O layout preso (sticky) é só CSS, na variante "cine"; aqui fica o que depende da rolagem.
import { useEffect } from "react";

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
    const canvas = el?.querySelector("canvas");
    if (canvas) handleOf(canvas)?.setProgress(p);
  };
  const root = document.documentElement;
  const all = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  const text = document.querySelector<HTMLElement>("[data-hero-text]");
  const sphere = document.querySelector<HTMLElement>("[data-hero] [data-ascii='sphere']");
  const ball = sphere?.querySelector("canvas") ?? null;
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
  const drawings = [
    ...all("[data-ascii='numeral']").map((el) => drawing(el, (r) => smoothstep(0.1, 0.6, 1 - r.top / innerHeight))),
    ...all("[data-ascii='monument']").map((el) => drawing(el, (r) => clamp((innerHeight - r.top) / (r.height * 0.9)))),
  ];

  const frame = () => {
    const vh = innerHeight;
    if (hero) {
      const p = pinned(hero.getBoundingClientRect());
      const burst = smoothstep(0.12, 0.85, p);
      const opacity = (1 - smoothstep(0.02, 0.3, p)).toFixed(3);
      css(text, {
        transform: `translateY(${(-smoothstep(0, 0.35, p) * 140).toFixed(1)}px)`,
        opacity,
        pointerEvents: opacity === "0.000" ? "none" : "", // invisível não pode cobrir a esfera com links
      });
      css(ball, {
        transform: `translateY(${(-smoothstep(0, 0.4, p) * vh * 0.18).toFixed(1)}px) scale(${(1 + burst * 1.6).toFixed(3)})`,
        opacity: (1 - smoothstep(0.72, 1, p)).toFixed(3),
      });
      progress(sphere, p);
    }
    for (const draw of drawings) draw();
  };

  // Só se esconde o que está abaixo da tela; o que ficou para trás num salto também é revelado.
  const reveals = all("[data-reveal]");
  const reveal = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        (target as HTMLElement).dataset.reveal = "shown";
        reveal.unobserve(target);
      }
    },
    { rootMargin: "100000px 0px -15% 0px" },
  );
  for (const el of reveals) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.dataset.reveal = "hidden";
    reveal.observe(el);
  }

  const trigger = triggers.create({ start: 0, end: "max", onUpdate: frame, onRefresh: frame });
  document.addEventListener("asciimount", frame); // peça montada depois pega a posição atual
  frame();
  root.dataset.scroll = "ready";

  return () => {
    trigger.kill();
    reveal.disconnect();
    document.removeEventListener("asciimount", frame);
    delete root.dataset.scroll;
    for (const el of reveals) el.dataset.reveal = "";
    css(text, CLEAR);
    css(ball, CLEAR);
    progress(sphere, 0);
    for (const el of all("[data-ascii='numeral'], [data-ascii='monument']")) progress(el, 1);
  };
}

export function ScrollMotion() {
  useEffect(() => {
    let cancelled = false;
    let media: { revert(): void } | undefined;
    const load = async () => {
      const [{ gsap }, { ScrollTrigger }, engine] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("@/lib/ascii/engine"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const matched = gsap.matchMedia();
      matched.add(QUERY, () => animate(engine, ScrollTrigger));
      media = matched;
    };
    // Sem o chunk a página fica como sem animação, sem os trechos presos.
    const start = () => void load().catch(() => document.documentElement.classList.remove("motion"));
    // O Safari não tem requestIdleCallback.
    const idle = typeof requestIdleCallback === "function" ? requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 200);
    return () => {
      cancelled = true;
      (window.cancelIdleCallback ?? clearTimeout)(idle);
      media?.revert();
    };
  }, []);

  return null;
}

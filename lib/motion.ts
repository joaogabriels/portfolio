// O movimento do site num lugar só. Em CSS os mesmos valores estão em app/globals.css (--ease-out e --duration-*).
export const EASE = "expo.out"; // a curva de --ease-out
export const DUR = { fast: 0.2, base: 0.6, slow: 0.9 };
export const STAGGER = 0.07;

// Movimento reduzido ou "Pausar animações": tudo acontece sem movimento.
export const still = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "paused";

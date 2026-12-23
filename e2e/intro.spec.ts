import { expect, type Page, test } from "@playwright/test";

import { projects, site } from "../content/site.ts";

const cover = (page: Page) => page.locator("canvas[data-intro]");
const intro = /(^|\s)intro(\s|$)/;
// A cobertura dura no máximo 3,5 s (conferido no CSS); o resto é folga para máquina carregada.
const gone = { timeout: 4500 };

async function open(page: Page, path = "/") {
  await page.goto(path, { waitUntil: "commit" });
  await expect(cover(page)).toBeAttached();
}

test("aparece na primeira visita, termina sozinha e não volta ao recarregar", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await open(page);
  await expect(cover(page)).toBeVisible();
  await expect(cover(page)).toHaveAttribute("aria-hidden", "true");
  await expect(cover(page)).toHaveCSS("pointer-events", "none");
  await expect(page.locator("h1")).toBeVisible();
  await expect(cover(page)).toHaveCSS("animation-delay", "3.5s");
  await expect(cover(page)).toBeHidden(gone);
  await expect(page.locator("html")).not.toHaveClass(intro);

  await page.reload();
  await expect(cover(page)).toBeHidden();
  await expect(page.locator("html")).not.toHaveClass(intro);
  expect(errors).toEqual([]);
});

const inputs: Record<string, (page: Page) => Promise<unknown>> = {
  tecla: (page) => page.keyboard.press("Shift"),
  clique: (page) => page.mouse.click(5, 300),
  rolagem: (page) => page.mouse.wheel(0, 200),
  toque: (page) => page.evaluate(() => dispatchEvent(new Event("touchmove"))),
  "barra de rolagem": (page) => page.evaluate(() => scrollTo({ top: 200, behavior: "instant" })),
};

for (const [name, input] of Object.entries(inputs)) {
  test(`termina com ${name}`, async ({ page }) => {
    await open(page);
    await expect(cover(page)).toBeVisible();
    await input(page);
    await expect(cover(page)).toBeHidden({ timeout: 500 });
  });
}

for (const path of ["/#projetos", "/projetos/marketplace-veterinario"]) {
  test(`não aparece em ${path}`, async ({ page }) => {
    await open(page, path);
    await expect(cover(page)).toBeHidden();
    await expect(page.locator("html")).not.toHaveClass(intro);
  });
}

test("ir da home a um projeto e voltar não repete a abertura", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.keyboard.press("Shift");
  await page.evaluate(() => ((window as unknown as { kept: boolean }).kept = true));

  // Com JavaScript o cartão abre os detalhes na home; a página do projeto continua existindo para quem chega pelo link.
  await page.goto(`/projetos/${projects[0].slug}`);
  await page.evaluate(() => ((window as unknown as { kept: boolean }).kept = true));
  await expect(page.locator("h1")).toHaveText(projects[0].title);
  await page.getByRole("banner").getByRole("link", { name: "Início" }).click();
  await expect(page.locator("h1")).toContainText(site.name);
  await expect(page.locator("[data-hero]")).toBeAttached();

  // Navegação no cliente: o documento é o mesmo.
  expect(await page.evaluate(() => (window as unknown as { kept?: boolean }).kept)).toBe(true);
  await expect(cover(page)).toBeHidden();
  await expect(page.locator("html")).not.toHaveClass(intro);
});

// Os dois testes abaixo param o relógio da cobertura, para não depender da velocidade da máquina.
const coverAt = (page: Page, ms: number) =>
  cover(page).evaluate((c, at) => {
    const animation = c.getAnimations()[0];
    animation.pause();
    animation.currentTime = at;
  }, ms);

async function holdScripts(page: Page) {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await held;
    await route.continue();
  });
  return () => release();
}

test("desenha a chuva de caracteres durante a abertura", async ({ page }) => {
  await page.addInitScript(() => {
    const look = () => {
      const c = document.querySelector<HTMLCanvasElement>("canvas[data-intro]");
      if (c && document.documentElement.classList.contains("intro") && c.style.background === "transparent") {
        // O canvas é desenhado pelo worker: só dá para ler copiando.
        const copy = document.createElement("canvas");
        copy.width = c.width;
        copy.height = c.height;
        const g = copy.getContext("2d")!;
        g.drawImage(c, 0, 0);
        const lit = g.getImageData(0, 0, copy.width, copy.height).data.some(Boolean);
        if (lit) return void ((window as unknown as { rained: boolean }).rained = true);
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  const release = await holdScripts(page);
  await open(page);
  await coverAt(page, 0);
  release();
  await expect.poll(() => page.evaluate(() => (window as unknown as { rained?: boolean }).rained)).toBe(true);
});

test("hidratação atrasada conta o tempo desde o início da cobertura", async ({ page }) => {
  const release = await holdScripts(page);
  await open(page);
  await coverAt(page, 3000); // passada da duração da chuva
  release();
  await expect(page.locator("html")).not.toHaveClass(intro);
  // Sem desenhar nada: contando da hidratação, a chuva ainda começaria.
  expect(await cover(page).evaluate((c: HTMLCanvasElement) => c.style.background)).toBe("");
});

test.describe("movimento reduzido", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("não aparece", async ({ page }) => {
    await open(page);
    await expect(cover(page)).toBeHidden();
    await expect(page.locator("html")).not.toHaveClass(intro);
  });
});

test("some com os scripts bloqueados", async ({ page }) => {
  await page.route("**/_next/static/**/*.js*", (route) => route.abort());
  await open(page);
  await expect(cover(page)).toBeVisible();
  await expect(cover(page)).toBeHidden({ timeout: 4000 });
});

test("some normalmente com sessionStorage indisponível", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new Error("bloqueado");
      },
    });
  });
  await open(page);
  await expect(cover(page)).toBeVisible();
  await expect(cover(page)).toBeHidden(gone);
});

test("a esfera só é desenhada depois que a abertura sai", async ({ page }) => {
  const release = await holdScripts(page);
  await open(page);
  await coverAt(page, -600_000); // no futuro: a chuva não termina durante o teste
  release();
  const drawn = (piece: string) =>
    page
      .locator(`[data-ascii='${piece}'] > canvas`)
      .evaluate((c: HTMLCanvasElement) => c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data.some(Boolean));
  // A rolagem pronta mostra que os scripts carregaram sob a abertura; em tela estreita ela não liga e basta a rede ociosa.
  if (page.viewportSize()!.width > 860) await expect(page.locator("html")).toHaveAttribute("data-scroll", "ready", { timeout: 15_000 });
  await page.waitForLoadState("networkidle");
  await expect(page.locator("html")).toHaveClass(intro);
  expect(await drawn("sphere")).toBe(false);
  await page.keyboard.press("Shift");
  await expect.poll(() => drawn("sphere")).toBe(true);
});

const workers = {
  "sem Worker": () => Object.defineProperty(window, "Worker", { value: undefined }),
  "com o Worker falhando": () => {
    const Broken = function () {
      const worker = new EventTarget() as EventTarget & { onerror?: (e: Event) => void; terminate(): void };
      worker.terminate = () => {};
      setTimeout(() => worker.onerror?.(new Event("error")));
      return worker;
    };
    Object.defineProperty(window, "Worker", { value: Broken });
  },
};

for (const [name, script] of Object.entries(workers)) {
  test(`${name}, a abertura é desenhada, termina e a página fica utilizável`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(script);
    await page.addInitScript(() => {
      const look = () => {
        const c = document.querySelector<HTMLCanvasElement>("canvas[data-intro]");
        if (c && c.style.background === "transparent") return void ((window as unknown as { rained: boolean }).rained = true);
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    const release = await holdScripts(page);
    await open(page);
    await coverAt(page, 0);
    release();
    await expect(page.locator("html")).not.toHaveClass(intro, { timeout: 10_000 });
    await expect(cover(page)).toBeHidden();
    expect(await page.evaluate(() => (window as unknown as { rained?: boolean }).rained)).toBe(true);
    // Antes de a página ficar pronta o roteador ainda repõe a URL inicial e apagaria a âncora.
    if (page.viewportSize()!.width > 860) await expect(page.locator("html")).toHaveAttribute("data-scroll", "ready", { timeout: 15_000 });
    // As linhas do título ainda sobem logo depois da abertura e podem passar por cima do botão: o clique é repetido.
    await expect(async () => {
      await page.getByRole("link", { name: "Ver projetos" }).click();
      await expect(page).toHaveURL(/#projetos$/, { timeout: 1000 });
    }).toPass({ timeout: 10_000 });
    expect(errors).toEqual([]);
  });
}

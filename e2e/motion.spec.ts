import { expect, type Locator, type Page, test } from "@playwright/test";

import { experiences } from "../content/site.ts";

test.use({ viewport: { width: 1440, height: 900 } });

test.beforeEach(async ({ page }) => {
  // Sem a abertura: a classe sai antes da hidratação, e nada chega a esperar por ela.
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => document.documentElement.classList.remove("intro")));
});

const ready = (page: Page) => expect(page.locator("html")).toHaveAttribute("data-scroll", "ready", { timeout: 15_000 });
const sphere = (page: Page) => page.locator("[data-hero] [data-ascii] > canvas");

async function open(page: Page, path = "/") {
  await page.goto(path);
  await ready(page);
}

/** Rola até `fraction` do trecho preso do elemento. */
const scrollWithin = (target: Locator, fraction: number) =>
  target.evaluate((el, k) => {
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (el.clientHeight - innerHeight) * k, behavior: "instant" });
  }, fraction);

const drawn = (canvas: Locator) =>
  canvas.evaluate((c: HTMLCanvasElement) => c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data.some(Boolean));

/** Segura a carga do GSAP até `releaseGsap`. */
const holdGsap = (page: Page) =>
  page.addInitScript(() => {
    window.requestIdleCallback = (callback) => {
      addEventListener("go", () => callback({ didTimeout: false, timeRemaining: () => 1 }), { once: true });
      return 1;
    };
  });

// Reenvia: com a máquina carregada, a hidratação pode ainda não ter registrado o ouvinte.
const releaseGsap = (page: Page) =>
  expect(async () => {
    await page.evaluate(() => dispatchEvent(new Event("go")));
    await expect(page.locator("html")).toHaveAttribute("data-scroll", "ready", { timeout: 1000 });
  }).toPass({ timeout: 20_000 });

const rows = (page: Page) => page.getByRole("region", { name: "Experiências" }).locator("li[data-experience]");

async function expectStatic(page: Page) {
  await expect(rows(page)).toHaveCount(experiences.length);
  for (const item of await page.locator("[data-reveal]").all()) {
    await expect(item).toHaveCSS("opacity", "1");
    await expect(item).toHaveCSS("transform", "none");
  }
}

test("rolar até a metade do topo muda a esfera, mesmo pausada", async ({ page }) => {
  await open(page);
  await expect.poll(() => drawn(sphere(page))).toBe(true);
  await page.evaluate(() => {
    document.documentElement.dataset.motion = "paused";
    document.dispatchEvent(new Event("motionchange"));
  });
  const before = await sphere(page).evaluate((c: HTMLCanvasElement) => c.toDataURL());

  await scrollWithin(page.locator("[data-hero]"), 0.5);
  await expect.poll(() => sphere(page).evaluate((c: HTMLCanvasElement) => c.toDataURL())).not.toBe(before);
  await expect(sphere(page)).not.toHaveCSS("transform", "none");
  await expect(page.locator("[data-hero-text]")).toHaveCSS("opacity", "0");
});

test("o topo já nasce com o tamanho final da esfera", async ({ page }) => {
  await page.route("**/_next/static/**/*.js*", (route) => route.abort());
  await page.goto("/");
  const height = () => sphere(page).evaluate((c) => c.clientHeight);
  const first = await height();
  // Uma tela menos o cabeçalho de 96 px.
  expect(first).toBe(900 - 96);

  await page.unrouteAll();
  await open(page);
  expect(await height()).toBe(first);
});

test("a quinta experiência entra ao chegar nela, sem trecho preso", async ({ page }) => {
  await open(page);
  const last = rows(page).nth(4);
  const body = last.locator("[data-reveal]");
  await expect(body).toHaveCSS("opacity", "0");

  await last.evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "center" }));
  await expect(body).toHaveCSS("opacity", "1");
  for (const item of await rows(page).all()) await expect(item).toHaveCSS("position", "static");
  expect((await last.boundingBox())!.height).toBeLessThan(900);
});

test("o que já está na tela quando o GSAP chega não é escondido", async ({ page }) => {
  await holdGsap(page);
  await page.goto("/", { waitUntil: "networkidle" });
  const first = rows(page).first();
  await first.evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight / 2, behavior: "instant" }));
  await releaseGsap(page);
  await expect(first.locator("[data-reveal]")).toHaveCSS("opacity", "1");
});

test("o monumento já na tela quando o GSAP chega não é apagado", async ({ page }) => {
  await holdGsap(page);
  await page.goto("/", { waitUntil: "networkidle" });
  const monument = page.locator("[data-ascii='monument'] canvas");
  // Só o topo na tela: pela rolagem, a revelação estaria quase no começo.
  await monument.evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight + 200, behavior: "instant" }));
  await page.evaluate(() => {
    document.documentElement.dataset.motion = "paused";
    document.dispatchEvent(new Event("motionchange"));
  });
  await expect.poll(() => drawn(monument)).toBe(true);
  await page.evaluate(() => document.fonts.ready);
  const before = await monument.evaluate((c: HTMLCanvasElement) => c.toDataURL());

  await releaseGsap(page);
  expect((await monument.evaluate((c: HTMLCanvasElement) => c.toDataURL())) === before).toBe(true);
});

test("texto apagado do topo não recebe cliques", async ({ page }) => {
  await open(page);
  const link = page.getByRole("link", { name: "Ver projetos" });
  const hit = () =>
    link.evaluate((a) => {
      const r = a.getBoundingClientRect();
      return a.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    });
  expect(await hit()).toBe(true);
  await scrollWithin(page.locator("[data-hero]"), 0.35);
  await expect(page.locator("[data-hero-text]")).toHaveCSS("opacity", "0");
  expect(await hit()).toBe(false);

  await link.focus();
  await expect(link).toBeFocused();
  await expect(page.locator("[data-hero-text]")).toHaveCSS("pointer-events", "auto");

  await link.blur();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("[data-hero-text]")).toHaveCSS("pointer-events", "auto");
});

test("seções abaixo da tela entram ao rolar", async ({ page }) => {
  await open(page);
  const contact = page.locator("#contato [data-reveal]");
  await expect(contact).toHaveCSS("opacity", "0");
  await contact.evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "center" }));
  await expect(contact).toHaveCSS("opacity", "1");
});

for (const id of ["trajetoria", "projetos", "contato"]) {
  test(`/#${id} chega no lugar certo`, async ({ page }) => {
    await open(page, `/#${id}`);
    await expect.poll(() => page.locator(`#${id}`).evaluate((el) => Math.abs(Math.round(el.getBoundingClientRect().top)))).toBeLessThan(2);
    await expect(page.locator(`#${id} [data-reveal]`).first()).toHaveCSS("opacity", "1");
  });
}

test("os links internos chegam no lugar certo", async ({ page }) => {
  await open(page);
  const top = (id: string) => page.locator(`#${id}`).evaluate((el) => Math.abs(Math.round(el.getBoundingClientRect().top)));
  await page.getByRole("link", { name: "Ver projetos" }).click();
  await expect.poll(() => top("projetos"), { timeout: 10_000 }).toBeLessThan(2);
  await page.getByRole("banner").getByRole("link", { name: "Vamos conversar" }).evaluate((a: HTMLAnchorElement) => a.click());
  await expect.poll(() => top("contato"), { timeout: 10_000 }).toBeLessThan(2);
});

test("foco em área apagada a traz de volta", async ({ page }) => {
  await open(page);
  await scrollWithin(page.locator("[data-hero]"), 0.5);
  const text = page.locator("[data-hero-text]");
  await expect(text).toHaveCSS("opacity", "0");
  await page.getByRole("link", { name: "Ver projetos" }).focus();
  await expect(text).toHaveCSS("opacity", "1");
  await expect(page.getByRole("link", { name: "Ver projetos" })).toBeInViewport();

  const contact = page.locator("#contato [data-reveal]");
  await contact.locator("a").first().evaluate((a: HTMLAnchorElement) => a.focus({ preventScroll: true }));
  await expect(contact).toHaveCSS("opacity", "1");
});

test("de 1440 para 390 px nada da trajetória fica escondido", async ({ page }) => {
  await open(page);
  await rows(page).nth(1).evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(rows(page)).toHaveCount(experiences.length);
  // As entradas valem também em tela estreita: nada pode ficar preso escondido depois de chegar à tela.
  for (const item of await page.locator("[data-reveal]").all()) {
    await item.evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "center" }));
    await expect(item).toHaveCSS("opacity", "1");
    await expect(item).toHaveCSS("transform", "none");
  }
  for (const item of await rows(page).all()) await expect(item).toHaveCSS("position", "static");
});

test.describe("movimento reduzido", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("tudo visível sem rolar", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expectStatic(page);
  });
});

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("nada fica preso nem escondido", async ({ page }) => {
    await page.goto("/");
    await expectStatic(page);
    await expect(page.locator("[data-hero] > div")).toHaveCSS("position", "static");
  });
});

test("a esfera do worker é idêntica à desenhada na thread principal", async ({ browser }) => {
  // Movimento reduzido fixa o tempo do quadro.
  const frame = async (withWorker: boolean) => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    if (!withWorker) await page.addInitScript(() => Object.defineProperty(window, "Worker", { value: undefined }));
    let workers = 0;
    page.on("worker", () => workers++);
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(() => drawn(sphere(page))).toBe(true);
    await page.waitForTimeout(500);
    const pixels = await sphere(page).evaluate((c: HTMLCanvasElement) => c.toDataURL());
    await context.close();
    return { pixels, workers };
  };
  const [remote, local] = [await frame(true), await frame(false)];
  expect(remote.workers).toBeGreaterThan(0);
  expect(local.workers).toBe(0);
  expect(remote.pixels === local.pixels).toBe(true);
});

test("no celular a fila tem a altura do item da vez, sem vazio embaixo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const list = page.locator("#experiencias");
  // Altura da fila menos a do item indicado: sobram só as bordas.
  const slack = (index: number) =>
    list.evaluate((el, i) => el.getBoundingClientRect().height - (el.children[i] as HTMLElement).offsetHeight, index);

  await expect.poll(() => slack(0)).toBeLessThanOrEqual(2);
  const last = (await list.locator("> li").count()) - 1;
  await list.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
  await expect.poll(() => slack(last)).toBeLessThanOrEqual(2);
  await expect.poll(() => slack(last)).toBeGreaterThanOrEqual(0);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect.poll(() => list.evaluate((el) => el.style.height)).toBe("");
});

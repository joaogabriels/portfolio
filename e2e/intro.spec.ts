import { expect, type Page, test } from "@playwright/test";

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

test("navegação no cliente até a home não dispara a abertura", async ({ page }) => {
  await page.goto("/projetos/marketplace-veterinario", { waitUntil: "networkidle" });
  // push antes de o roteador ficar pronto é ignorado, por isso repete.
  await expect(async () => {
    await page.evaluate(() => (window as unknown as { next: { router: { push(path: string): void } } }).next.router.push("/"));
    await expect(page.locator("#contato")).toBeAttached({ timeout: 1000 });
  }).toPass();
  await expect(cover(page)).toBeHidden();
  await expect(page.locator("html")).not.toHaveClass(intro);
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
  await open(page);
  await page.waitForLoadState("load");
  const drawn = () =>
    page
      .locator("[data-ascii='sphere'] canvas")
      .evaluate((c: HTMLCanvasElement) => c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data.some(Boolean));
  if (await page.locator("html.intro").count()) expect(await drawn()).toBe(false);
  await page.keyboard.press("Shift");
  await expect.poll(drawn).toBe(true);
});

import { expect, test } from "@playwright/test";

import { experiences, projects, recommendations, services, site } from "../content/site.ts";

test.use({ javaScriptEnabled: false });

test("conteúdo da home presente sem JavaScript", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText(site.name);

  for (const { title } of [...experiences, ...services, ...projects]) {
    await expect(page.getByRole("heading", { level: 3, name: title, exact: true })).toBeVisible();
  }

  const quotes = page.locator("#recomendacoes figure");
  await expect(quotes).toHaveCount(recommendations.length);
  for (const [index, { name, text }] of recommendations.entries()) {
    await expect(quotes.nth(index).locator("figcaption")).toContainText(name);
    await expect(quotes.nth(index).locator("blockquote p")).toHaveText(text);
    await expect(quotes.nth(index)).toBeVisible();
  }

  await expect(page.locator("#contato a[href^='mailto:']")).toHaveAttribute("href", `mailto:${site.email}`);
  for (const link of await page.locator("a[href^='mailto:']").all()) {
    await expect(link).toHaveAttribute("href", `mailto:${site.email}`);
  }
  expect(await page.locator("body").innerText()).not.toMatch(/\[[A-ZÁ]/);
});

test("sem rolagem horizontal nem texto cortado", async ({ page }) => {
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator("#contato")).toBeAttached();

    // A raiz recorta o excesso, então medir também cada texto.
    const overflow = await page.evaluate(() => {
      const max = document.documentElement.clientWidth;
      const clipped = [...document.querySelectorAll("h1, h2, h3, p, a, mark, li, span")]
        .filter((el) => !el.closest(".swipe") && el.getBoundingClientRect().right > max + 0.5) // a fila do celular passa da borda de propósito
        .map((el) => el.textContent);
      return { scroll: document.documentElement.scrollWidth - max, clipped };
    });
    expect(overflow, `largura ${width}`).toEqual({ scroll: 0, clipped: [] });
  }
});

test("trajetória é uma lista ordenada e os quatro serviços ficam à vista", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("region", { name: "Experiências" }).locator("ol > li")).toHaveCount(experiences.length);
  for (const { text } of [...experiences, ...services]) await expect(page.getByText(text)).toBeVisible();
});

test("controles têm ao menos 44 px de altura e foco visível", async ({ page }) => {
  await page.goto("/");
  const controls = page.locator("[data-slot='button']:visible, #projetos a:visible"); // os detalhes dos projetos nascem fechados
  for (const control of await controls.all()) {
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("banner").getByRole("link", { name: "Início" })).toHaveCSS("outline-style", "solid");
});

test("atalho para o conteúdo aparece no foco", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");

  const skip = page.getByRole("link", { name: "Pular para o conteúdo" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
});

test("a luz do topo existe em CSS, sem JavaScript, e fica fora da árvore de acessibilidade", async ({ page }) => {
  await page.goto("/");
  const light = page.locator(".hero-light");
  await expect(light).toHaveAttribute("aria-hidden", "true");
  expect(await light.evaluate((el) => getComputedStyle(el, "::before").backgroundImage)).toContain("grain.png");
});

test.describe("desenhos ASCII", () => {
  test.use({ javaScriptEnabled: true });

  test("a abertura e a entrada do título não deslocam a página", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { shift: number };
      w.shift = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) w.shift += (entry as unknown as { value: number }).value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-scroll", "ready");
    await expect(page.locator("html")).not.toHaveClass(/intro/, { timeout: 10_000 });
    await page.waitForTimeout(1500);
    // Só a troca de fonte pode mexer no texto; a troca das linhas do título por máscaras, não.
    expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.005);
  });

  test("com movimento reduzido a luz do topo fica na versão em CSS", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await page.waitForTimeout(2500);
    await expect(page.locator(".hero-light canvas")).not.toHaveAttribute("data-live");
    await expect(page.locator(".hero-light canvas")).toHaveCSS("opacity", "0");
    await context.close();
  });

  test("esfera pausada fica parada", async ({ page }) => {
    await page.goto("/");
    const canvas = page.locator("[data-ascii='sphere'] > canvas");
    await canvas.scrollIntoViewIfNeeded();
    const pixels = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());

    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(() => canvas.evaluate((c: HTMLCanvasElement) => c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data.some(Boolean)))
      .toBe(true);
    const first = await pixels();
    await expect.poll(pixels).not.toBe(first);

    await page.getByRole("button", { name: "Pausar animações" }).evaluate((b: HTMLButtonElement) => b.click()); // no rodapé: sem rolar até lá
    await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
    await expect(page.getByRole("button", { name: "Retomar animações" })).toHaveCount(1);

    // Um quadro já pedido ao worker ainda pode chegar depois da pausa; em movimento, 500 ms nunca dariam a mesma imagem.
    await expect(async () => {
      const paused = await pixels();
      await page.waitForTimeout(500);
      expect((await pixels()) === paused).toBe(true);
    }).toPass({ timeout: 10_000 });
  });

  test("o cursor afasta os caracteres, menos com as animações pausadas", async ({ page }) => {
    await page.goto(`/projetos/${projects[1].slug}`);
    const canvas = page.locator("article canvas");
    await expect(canvas).toHaveAttribute("data-drawn", "", { timeout: 15_000 });
    await canvas.scrollIntoViewIfNeeded();
    const box = (await canvas.boundingBox())!;
    const at = { x: box.width * 0.45, y: box.height * 0.62 }; // lateral do carro
    // Tinta em volta do ponto: some quando os caracteres se afastam.
    const ink = () =>
      canvas.evaluate((c: HTMLCanvasElement, { x, y }) => {
        const k = c.width / c.clientWidth;
        const { data } = c.getContext("2d")!.getImageData((x - 8) * k, (y - 8) * k, 16 * k, 16 * k);
        return data.reduce((sum, v, i) => (i % 4 === 3 ? sum + v : sum), 0);
      }, at);
    // A capa entra desenhando-se: espera a entrada terminar.
    await expect.poll(ink).toBeGreaterThan(0);
    await page.waitForTimeout(1200);
    const before = await ink();
    await page.mouse.move(box.x + at.x, box.y + at.y);
    await expect.poll(ink).toBeLessThan(before * 0.5);
    await page.mouse.move(box.x - 20, box.y);
    await expect.poll(ink).toBeGreaterThan(before * 0.6);

    await page.getByRole("button", { name: "Pausar animações" }).last().evaluate((b: HTMLButtonElement) => b.click());
    await page.waitForTimeout(500);
    await page.mouse.move(box.x + at.x, box.y + at.y);
    await page.waitForTimeout(500);
    expect(await ink()).toBeGreaterThan(before * 0.6);
  });

  test("com movimento reduzido a capa é a imagem", async ({ browser }) => {
    for (const reducedMotion of ["reduce", "no-preference"] as const) {
      const context = await browser.newContext({ reducedMotion });
      const page = await context.newPage();
      await page.goto(`/projetos/${projects[0].slug}`, { waitUntil: "networkidle" });
      const image = page.getByRole("img", { name: projects[0].coverAlt });
      await expect(image).toHaveCSS("opacity", reducedMotion === "reduce" ? "1" : "0");
      await expect(page.locator("article canvas")).toBeVisible({ visible: reducedMotion !== "reduce" });
      await context.close();
    }
  });

  test("canvas acompanha a largura do espaço", async ({ page }) => {
    const canvas = page.locator("[data-ascii='sphere'] > canvas");
    const sizes = () =>
      canvas.evaluate((c: HTMLCanvasElement) => ({
        css: c.clientWidth - c.parentElement!.clientWidth,
        bitmap: c.width - Math.round(c.clientWidth * (c.clientWidth < 500 ? 2 : Math.min(2, devicePixelRatio))),
      }));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect.poll(sizes).toEqual({ css: 0, bitmap: 0 });

    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(sizes).toEqual({ css: 0, bitmap: 0 });
  });
});

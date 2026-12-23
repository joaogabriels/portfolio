import { expect, type Page, test } from "@playwright/test";

import { projects } from "../content/site.ts";

const [first, second] = projects;
const card = (page: Page, slug: string) => page.locator(`#projetos a[href='/projetos/${slug}']`).first();
const panel = (page: Page, slug: string) => page.locator(`#detalhes-${slug}`);
// Nenhuma peça fica com transform depois do movimento.
const settled = (page: Page) =>
  expect
    .poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLElement>("#projetos [data-fly], #projetos ~ section, footer")].every((el) => !el.style.transform)))
    .toBe(true);

test.beforeEach(async ({ page }) => {
  // Sem a abertura: a classe sai antes da hidratação, e nada chega a esperar por ela.
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => document.documentElement.classList.remove("intro")));
});

async function home(page: Page) {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(card(page, first.slug)).toHaveAttribute("aria-expanded", "false");
  await card(page, first.slug).scrollIntoViewIfNeeded();
}

test("o cartão abre no lugar, mostra o que a página mostra e Escape o fecha, devolvendo o foco", async ({ page }) => {
  await home(page);
  await expect(card(page, first.slug)).toHaveAttribute("aria-controls", `detalhes-${first.slug}`);
  await expect(panel(page, first.slug)).toBeHidden();

  // A capa é o mesmo canvas do começo ao fim: viaja com o cartão, sem ser recriada.
  const canvas = card(page, first.slug).locator("canvas");
  await canvas.evaluate((el) => (el.dataset.same = "1"));

  await card(page, first.slug).click();
  await expect(card(page, first.slug)).toHaveAttribute("aria-expanded", "true");
  await expect(canvas).toHaveAttribute("data-same", "1");
  await expect(panel(page, first.slug)).toBeVisible();
  await expect(panel(page, first.slug)).toBeFocused();
  await expect(page).toHaveURL(/\/$/);
  for (const text of [first.problem, first.role, ...first.built]) await expect(panel(page, first.slug).getByText(text, { exact: true })).toBeVisible();
  for (const tag of first.stack) await expect(panel(page, first.slug).locator("li").getByText(tag, { exact: true })).toBeVisible();
  await settled(page);
  await expect(panel(page, first.slug)).toBeInViewport();

  await page.keyboard.press("Escape");
  await expect(panel(page, first.slug)).toBeHidden();
  await expect(card(page, first.slug)).toHaveAttribute("aria-expanded", "false");
  await expect(card(page, first.slug)).toBeFocused();
  await settled(page);
  await expect(canvas).toHaveAttribute("data-same", "1");
});

test("só um fica aberto: abrir outro fecha o primeiro", async ({ page }) => {
  await home(page);
  await card(page, first.slug).click();
  await expect(panel(page, first.slug)).toBeVisible();
  await card(page, second.slug).click();
  await expect(panel(page, second.slug)).toBeVisible();
  await expect(panel(page, second.slug)).toBeFocused();
  await expect(panel(page, first.slug)).toBeHidden();
  await expect(card(page, first.slug)).toHaveAttribute("aria-expanded", "false");
  await settled(page);
  // Com o mouse o foco muda de lugar sem anel.
  const ring = await panel(page, second.slug).evaluate((el) => {
    const { outlineStyle, outlineColor } = getComputedStyle(el);
    return outlineStyle !== "none" && outlineColor !== "rgba(0, 0, 0, 0)";
  });
  expect(ring).toBe(false);
  // Sem rolagem horizontal nem peça fora da tela com um projeto aberto.
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

test("funciona só com o teclado, com foco visível", async ({ page }) => {
  await home(page);
  await card(page, second.slug).focus();
  await page.keyboard.press("Enter");
  await expect(panel(page, second.slug)).toBeFocused();
  await expect(panel(page, second.slug)).toHaveCSS("outline-style", "solid");
  await settled(page);
  await expect(panel(page, second.slug)).not.toHaveCSS("outline-color", "rgba(0, 0, 0, 0)");

  await page.keyboard.press("Tab");
  const close = panel(page, second.slug).getByRole("button", { name: "Fechar" });
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS("outline-style", "solid");

  await page.keyboard.press("Enter");
  await expect(panel(page, second.slug)).toBeHidden();
  await expect(card(page, second.slug)).toBeFocused();
});

test("sem interceptar o clique, o cartão leva à página do projeto", async ({ page }) => {
  await home(page);
  await page.goto(await card(page, first.slug).getAttribute("href") ?? "");
  await expect(page).toHaveURL(new RegExp(`/projetos/${first.slug}$`));
  await expect(page.locator("h1")).toHaveText(first.title);
});

// Parado: o cartão troca de estado no mesmo quadro, sem transform em nenhuma peça.
async function expectStill(page: Page) {
  await page.evaluate(() => {
    const moved = () => [...document.querySelectorAll<HTMLElement>("#projetos *, #projetos ~ section, footer")].some((el) => el.style.transform || el.style.opacity);
    const state = window as unknown as { moved: boolean };
    state.moved = false;
    new MutationObserver(() => (state.moved ||= moved())).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["style"] });
  });
  await card(page, first.slug).click();
  await expect(panel(page, first.slug)).toBeVisible();
  await expect(panel(page, first.slug)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel(page, first.slug)).toBeHidden();
  await expect(card(page, first.slug)).toBeFocused();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as unknown as { moved: boolean }).moved)).toBe(false);
}

test("com as animações pausadas abre e fecha sem movimento", async ({ page }) => {
  await home(page);
  await page.getByRole("button", { name: "Pausar animações" }).last().evaluate((button: HTMLButtonElement) => button.click());
  await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
  await expectStill(page);
});

test.describe("movimento reduzido", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("abre e fecha sem movimento", async ({ page }) => {
    await home(page);
    await expectStill(page);
  });
});

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("o cartão é um link comum e os detalhes já estão no HTML", async ({ page }) => {
    await page.goto("/");
    for (const project of projects) {
      await expect(card(page, project.slug)).not.toHaveAttribute("aria-expanded");
      await expect(panel(page, project.slug)).toBeHidden();
      for (const text of [project.problem, project.role, ...project.built, ...project.stack]) await expect(panel(page, project.slug)).toContainText(text);
    }
    await card(page, first.slug).click();
    await expect(page).toHaveURL(new RegExp(`/projetos/${first.slug}$`));
    await expect(page.locator("h1")).toHaveText(first.title);
  });
});

import { expect, test } from "@playwright/test";

import { projects, site } from "../content/site.ts";
import { homeJsonLd } from "../lib/structured-data.ts";

test.use({ javaScriptEnabled: false });

const paths = ["/", ...projects.map(({ slug }) => `/projetos/${slug}`)];
const absolute = (path: string) => new URL(path, site.url).href;

test("cada página tem título, descrição, canônica e imagem de compartilhamento", async ({ page, request }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of paths) {
    await page.goto(path);
    const title = await page.title();
    const meta = async (selector: string) => (await page.locator(`meta[${selector}]`).getAttribute("content")) ?? "";
    const description = await meta("name='description'");
    titles.add(title);
    descriptions.add(description);
    expect(title).toContain(site.name);
    expect(description).not.toBe("");
    expect(await meta("property='og:title'")).toBe(title);
    expect(await meta("property='og:description'")).toBe(description);
    expect(await meta("name='twitter:card'")).toBe("summary_large_image");
    const canonical = await page.locator("link[rel='canonical']").getAttribute("href");
    expect(new URL(canonical!).href).toBe(absolute(path));

    const image = new URL(await meta("property='og:image'"));
    expect(image.origin).toBe(new URL(site.url).origin);
    const png = await request.get(image.pathname + image.search);
    expect(png.headers()["content-type"]).toBe("image/png");
  }
  expect(titles.size).toBe(paths.length);
  expect(descriptions.size).toBe(paths.length);
});

test("o sitemap lista as quatro páginas", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  expect(urls).toHaveLength(4);
  expect(urls).toEqual(paths.map(absolute));
});

test("robots.txt libera todos os robôs e aponta o sitemap", async ({ request }) => {
  const text = await (await request.get("/robots.txt")).text();
  expect(text).toContain("User-Agent: *\nAllow: /\n");
  expect(text).not.toContain("Disallow");
  expect(text).toContain(`Sitemap: ${absolute("/sitemap.xml")}`);
});

test("a home publica o JSON-LD do que está visível", async ({ page }) => {
  await page.goto("/");
  const json = await page.locator("script[type='application/ld+json']").textContent();
  expect(JSON.parse(json!)).toEqual(homeJsonLd());
  for (const text of [site.summary, site.role, site.email]) {
    await expect(page.getByText(text).first()).toBeVisible();
  }
});

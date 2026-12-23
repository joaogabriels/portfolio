// Gera as capas dos projetos com o mesmo motor ASCII do site: node scripts/render-covers.mjs
// Precisa de rede (JetBrains Mono do Google Fonts) e do Chrome do sistema.
import { readFile, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";

import { chromium } from "@playwright/test";

const covers = [
  ["marketplace-veterinario", "phone"],
  ["gestao-de-locadoras", "car"],
  ["operacao-crm-whatsapp", "hub"],
];
const root = new URL("..", import.meta.url);
const font = "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@600&display=block";

const browser = await chromium.launch({ channel: "chrome" });
// 760 x 570 a 2x: o dobro do cartão grande (740 px).
const page = await browser.newPage({ deviceScaleFactor: 2, reducedMotion: "reduce" });
await page.route("http://covers/**", async (route) => {
  const { pathname } = new URL(route.request().url());
  if (pathname === "/") {
    return route.fulfill({
      contentType: "text/html",
      body: `<link rel="stylesheet" href="${font}"><style>:root{--font-jetbrains-mono:"JetBrains Mono"}</style><canvas style="display:block;width:760px;height:570px"></canvas>`,
    });
  }
  const source = await readFile(new URL(`.${pathname.replace(/\.ts$/, "")}.ts`, root), "utf8");
  return route.fulfill({ contentType: "text/javascript", body: stripTypeScriptTypes(source) });
});

for (const [slug, name] of covers) {
  await page.goto("http://covers/", { waitUntil: "networkidle" });
  const url = await page.evaluate(async (name) => {
    await document.fonts.load('600 8px "JetBrains Mono"');
    if (!document.fonts.check('600 8px "JetBrains Mono"')) throw new Error("JetBrains Mono não carregou");
    const { mount } = await import("/lib/ascii/engine");
    const { pieces } = await import("/lib/ascii/pieces");
    const canvas = document.querySelector("canvas");
    mount(canvas, pieces[name]([]));
    await new Promise((resolve) => setTimeout(resolve, 500));
    for (let quality = 0.9; quality > 0.3; quality -= 0.05) {
      const url = canvas.toDataURL("image/webp", quality);
      if (((url.length - url.indexOf(",") - 1) * 3) / 4 <= 200 * 1024) return url;
    }
    throw new Error("capa não coube em 200 KB");
  }, name);
  const bytes = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
  await writeFile(new URL(`public/projetos/${slug}.webp`, root), bytes);
  console.log(slug, `${(bytes.length / 1024).toFixed(1)} KB`);
}

await browser.close();

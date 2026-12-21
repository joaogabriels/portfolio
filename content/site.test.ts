import assert from "node:assert/strict";
import { test } from "node:test";

import { chapters, projects, site } from "./site.ts";

const all = JSON.stringify({ site, chapters, projects });

test("sem placeholder nem dado proibido", () => {
  assert.doesNotMatch(all, /(\+55|\(?31\)?)\s?9?\d{4}|mgail|\[(Ano|Seu|Sua|Área|Resultado)/i);
});

test("cinco capítulos e três projetos com slug único", () => {
  assert.equal(chapters.length, 5);
  assert.equal(new Set(projects.map((p) => p.slug)).size, 3);
});

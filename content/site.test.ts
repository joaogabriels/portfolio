import assert from "node:assert/strict";
import { test } from "node:test";

import { agents, experiences, projects, recommendations, services, site } from "./site.ts";

const all = JSON.stringify({ site, experiences, services, projects, agents, recommendations });

test("sem placeholder nem dado proibido", () => {
  assert.doesNotMatch(all, /(\+55|\(?31\)?)\s?9?\d{4}|mgail|\[(Ano|Seu|Sua|Área|Resultado)/i);
});

test("cinco experiências, cinco serviços e três projetos com slug único", () => {
  assert.equal(experiences.length, 5);
  assert.equal(services.length, 5);
  assert.equal(new Set(projects.map((p) => p.slug)).size, 3);
});

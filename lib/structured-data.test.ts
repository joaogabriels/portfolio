import assert from "node:assert/strict";
import test from "node:test";

import { services, site } from "../content/site.ts";
import { homeJsonLd, jsonLdString } from "./structured-data.ts";

test("jsonLdString não deixa o conteúdo fechar o script", () => {
  const data = { name: "</script><script>alert(1)</script>" };
  const text = jsonLdString(data);
  assert.ok(!text.includes("<"));
  assert.deepEqual(JSON.parse(text), data);
});

test("JSON-LD repete os dados de content/site.ts", () => {
  const graph = (homeJsonLd() as { "@graph": Record<string, unknown>[] })["@graph"];
  const [person, website, profile, ...offers] = graph;
  assert.deepEqual(graph.map((node) => node["@type"]), ["Person", "WebSite", "ProfilePage", ...services.map(() => "Service")]);
  assert.equal(person.name, site.name);
  assert.equal(person.jobTitle, site.role);
  assert.equal(person.description, site.summary);
  assert.equal(person.email, `mailto:${site.email}`);
  assert.deepEqual(person.sameAs, [site.github, site.linkedin]);
  assert.deepEqual(person.knowsAbout, [...site.areas, ...site.skills]);
  assert.deepEqual(profile.mainEntity, { "@id": person["@id"] });
  assert.equal(website.name, site.name);
  assert.deepEqual(offers.map(({ name, description }) => [name, description]), services.map(({ title, text }) => [title, text]));
  for (const offer of offers) assert.deepEqual(offer.provider, { "@id": person["@id"] });
  assert.ok(!("telephone" in person));
});

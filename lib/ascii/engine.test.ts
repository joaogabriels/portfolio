import assert from "node:assert/strict";
import { test } from "node:test";

import { elapsed, nearest } from "./engine.ts";

// Regiões: esquerda e direita, de cima para baixo.
const shapes = [
  [0, 0, 0, 0, 0, 0], // vazio
  [0.3, 0.3, 0.3, 0.3, 0.3, 0.3], // médio
  [1, 1, 1, 1, 1, 1], // denso
  [0, 0, 0, 0, 0.9, 0.9], // embaixo
  [0.9, 0, 0.9, 0, 0.9, 0], // à esquerda
].flat();

test("tom liso escolhe pela densidade", () => {
  assert.equal(nearest(shapes, [0, 0, 0, 0, 0, 0]), 0);
  assert.equal(nearest(shapes, new Array(6).fill(0.35)), 1);
  assert.equal(nearest(shapes, new Array(6).fill(0.9)), 2);
});

test("silhueta escolhe pela forma", () => {
  assert.equal(nearest(shapes, [0, 0, 0.1, 0.1, 0.8, 0.8]), 3);
  assert.equal(nearest(shapes, [0.8, 0.1, 0.8, 0, 0.8, 0.1]), 4);
});

test("o relógio não conta o tempo parado nem saltos longos", () => {
  assert.equal(elapsed(0, 90_000), 0);
  assert.equal(elapsed(1000, 1016), 0.016);
  assert.equal(elapsed(1000, 9000), 0.1);
});

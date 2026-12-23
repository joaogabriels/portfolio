import assert from "node:assert/strict";
import { test } from "node:test";

import { box, put, raster } from "./solid.ts";

const view = { cx: 10, cy: 10, scale: 5, dist: 10 };

test("o sólido da frente cobre o de trás em qualquer ordem, e o papel fica vazio", () => {
  const dark = put(box(1, 1, 1, 0.1), [0, 0, 2]);
  const light = box(3, 3, 1, 1);
  for (const mesh of [[...dark, ...light], [...light, ...dark]]) {
    const { ink, depth } = raster(mesh, view, 20, 20, 1, 1);
    assert.ok(ink[10 * 20 + 10] > 0.8); // escuro no centro
    assert.ok(ink[10 * 20 + 4] < 0.5); // claro em volta
    assert.equal(depth[0], 0);
  }
});

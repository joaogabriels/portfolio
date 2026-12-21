import assert from "node:assert/strict";
import { test } from "node:test";

import { glyphFor } from "./engine.ts";

test("fundo claro devolve espaço", () => {
  assert.equal(glyphFor(1, 0, 0), " ");
  assert.equal(glyphFor(0.97, 0, 0), " ");
});

test("área escura devolve caractere denso", () => {
  assert.equal(glyphFor(0, 0, 0), "@");
  assert.equal(glyphFor(0.2, 0, 0), "O");
  assert.equal(glyphFor(0.5, 0, 0), "+");
});

// gx/gy são o Sobel da luminância; o ângulo compensa a célula de 7 x 11.
test("bordas seguem a direção do contorno", () => {
  assert.equal(glyphFor(0.5, 2, 0), "|");
  assert.equal(glyphFor(0.5, 0, 2), "-");
  assert.equal(glyphFor(0.5, 0.7, 1.1), "/");
  assert.equal(glyphFor(0.5, 0.7, -1.1), "\\");
});

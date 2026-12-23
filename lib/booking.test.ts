import assert from "node:assert/strict";
import { test } from "node:test";

import { freeSlots, parseRequest } from "./booking.ts";

// Quarta, 23/12/2026, 20h em Brasília.
const now = new Date("2026-12-23T23:00:00Z");

test("horários começam no dia seguinte, às 9h de Brasília, e pulam o fim de semana e o que está ocupado", () => {
  const slots = freeSlots(now, [{ start: "2026-12-24T12:15:00Z", end: "2026-12-24T12:45:00Z" }]);
  assert.equal(slots[0], "2026-12-24T13:00:00.000Z"); // 9h e 9h30 batem no compromisso
  assert.ok(!slots.some((s) => [0, 6].includes(new Date(Date.parse(s) - 3 * 3_600_000).getUTCDay())));
  assert.equal(slots.filter((s) => s.startsWith("2026-12-28")).length, 18);
  assert.equal(slots.at(-1), "2027-01-06T20:30:00.000Z"); // 17h30 do último dia
});

test("pedido inválido ou de robô é recusado", () => {
  const ok = { name: "Ana Lima", email: "ana@exemplo.com", slot: "2026-12-24T13:00:00.000Z", about: "" };
  assert.deepEqual(parseRequest(ok), ok);
  for (const bad of [{ name: "A" }, { email: "ana" }, { slot: "amanhã" }, { website: "x" }, { name: "Ana\nBcc: x" }, { about: "x".repeat(1001) }]) {
    assert.equal(parseRequest({ ...ok, ...bad }), null);
  }
  assert.equal(parseRequest(null), null);
});

import type { Piece } from "./engine";
import { ball, bar, circle, extrude, plate, put, turn, type Mesh } from "./solid";

// Seção de agentes: busto de robô. A cabeça vira de um lado para o outro e, com o cursor em cima, olha para ele; o busto se arrasta e volta balançando.
const side = turn(0, Math.PI / 2);
const head: Mesh = [
  ...extrude(plate(1.5, 1.1, 0.28), 0.9, 1),
  ...put(extrude(plate(1.14, 0.56, 0.2), 0.06, 0.25), [0, 0, 0.46]),
  ...[-0.26, 0.26].flatMap((x) => put(extrude(circle(0.12, 12), 0.04, 1.05), [x, 0.02, 0.5])),
  ...[-0.8, 0.8].flatMap((x) => put(extrude(circle(0.17, 12), 0.14, 0.5), [x, 0, 0], side)),
  ...bar([0, 0.55, 0], [0, 0.88, 0], 0.06, 0.06, 0.5, 8),
  ...put(ball(0.11, 0.3), [0, 0.96, 0]),
];
const body: Mesh = [
  ...bar([0, 0.02, 0], [0, -0.22, 0], 0.32, 0.32, 0.5, 8),
  ...put(extrude(plate(1.7, 1.1, 0.24), 0.8, 0.9), [0, -0.75, 0]),
  ...put(extrude(plate(0.8, 0.4, 0.1), 0.05, 0.3), [0, -0.66, 0.41]),
  ...[-1, 1].flatMap((s) => [
    ...put(ball(0.18, 0.5), [s * 0.98, -0.42, 0]),
    ...bar([s * 1.0, -0.46, 0], [s * 1.16, -1.2, 0.12], 0.22, 0.22, 0.7, 8),
  ]),
];

export const createRobot = (): Piece => ({
  fps: 24,
  drag: "spring",
  scene: (w, h, { t, pointer, tap }) => {
    const k = pointer?.k ?? 0;
    const look = turn(
      0.04 * Math.sin(t * 0.7) * (1 - k) + k * ((pointer?.y ?? 0) / h - 0.5) * 0.7,
      0.32 * Math.sin(t * 0.45) * (1 - k) + k * (((pointer?.x ?? 0) / w - 0.5) * 1.5 + 0.3),
    );
    return {
    mesh: put(
      [...put(head, [0, 0.55, 0], look), ...body],
      [0, -0.1, 0],
      turn(0.12 + (tap?.tilt ?? 0), -0.3 + 0.1 * Math.sin(t * 0.3) + (tap?.spin ?? 0)),
    ),
    view: { cx: w / 2, cy: h / 2, scale: Math.min(w / 4.2, h / 3.5), dist: 9 },
    };
  },
});

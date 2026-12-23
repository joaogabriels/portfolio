import type { Piece } from "./engine";
import { ball, bar, circle, extrude, loft, plate, put, turn, type Mesh, type Vec } from "./solid";

// Capa da operação de CRM: núcleo ligado a suporte (fone), CRM (funil) e WhatsApp (balão).
const arc = (r: number, from: number, to: number, n: number): Vec[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [Math.cos(a) * r, Math.sin(a) * r, 0];
  });
const chain = (points: Vec[], w: number, tone: number) => points.slice(1).flatMap((p, i) => bar(points[i], p, w, w, tone, 8));

const cup = (x: number) => [
  ...put(extrude(circle(0.27, 14), 0.2, 0.25), [x, -0.12, 0], turn(0, Math.PI / 2)),
  ...put(extrude(circle(0.2, 12), 0.12, 0.95), [x * 1.24, -0.12, 0], turn(0, Math.PI / 2)),
];
const headset: Mesh = [
  ...chain(arc(0.56, -0.15, Math.PI + 0.15, 12), 0.13, 0.95),
  ...cup(-0.54),
  ...cup(0.54),
  ...chain([[0.62, -0.28, 0.05], [0.5, -0.56, 0.2], [0.16, -0.64, 0.34]], 0.06, 0.5),
  ...put(ball(0.11, 0.2), [0.12, -0.64, 0.36]),
];

const upright = turn(-Math.PI / 2, 0);
const stage = (y: number, top: number, bottom: number, h: number, tone: number) =>
  put(loft(circle(bottom, 18, 0), circle(top, 18, h), tone), [0, y, 0], upright);
const funnel: Mesh = [...stage(0.24, 0.66, 0.5, 0.3, 0.95), ...stage(-0.14, 0.46, 0.3, 0.3, 0.6), ...stage(-0.62, 0.26, 0.12, 0.4, 0.3)];

const bubble: Mesh = [
  ...extrude(plate(1.4, 0.86, 0.26), 0.3, 0.98),
  ...extrude([[-0.45, -0.38], [-0.08, -0.38], [-0.52, -0.74]], 0.28, 0.98),
  ...[-0.36, 0, 0.36].flatMap((x) => put(extrude(circle(0.1, 10), 0.1, 0.12), [x, 0, 0.17])),
];

const ends: Vec[] = [[-1.45, 0.72, 0.25], [1.4, 0.72, -0.1], [0.12, -1.12, 0.35]];
const mesh: Mesh = [
  ...ball(0.46, 0.55),
  ...ends.flatMap((p) => bar(p.map((c) => c * 0.25), p.map((c) => c * 0.66), 0.09, 0.09, 0.35, 8)),
  ...put(headset, ends[0], turn(0.05, 0.35)),
  ...put(funnel, ends[1], turn(0.12, 0)),
  ...put(bubble, ends[2], turn(0, -0.1)),
];

export const createHub = (): Piece => ({
  fps: 24,
  scene: (w, h, { t }) => ({
    mesh: put(mesh, [0, 0.12, 0], turn(0.14, 0.12 + 0.26 * Math.sin(t * 0.45))),
    view: { cx: w / 2, cy: h / 2, scale: Math.min(w / 4.9, h / 3.6), dist: 9 },
  }),
});

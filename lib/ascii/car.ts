import type { Piece } from "./engine";
import { ball, bar, box, circle, extrude, loft, plate, put, turn, type Mesh, type Vec } from "./solid";

// Capa da gestão de locadoras: carro ligado a contrato, cobrança e rastreador.
const side = (points: Vec[], depth: number, tone: number) => extrude(points, depth, tone);
const at = (x0: number, x1: number, y: number, z: number): Vec[] => [[x0, y, -z], [x1, y, -z], [x1, y, z], [x0, y, z]];
const wheel = (x: number, z: number): Mesh => [
  ...put(extrude(circle(0.4, 16), 0.26, 0.15), [x, -0.42, z]),
  ...put(extrude(circle(0.21, 10), 0.05, 1.1), [x, -0.42, z * 1.2]),
];

const car: Mesh = [
  // carroceria, capô e traseira
  ...side([[-1.75, -0.44], [1.76, -0.44], [1.8, -0.06], [1.62, 0.14], [-1.64, 0.22], [-1.8, 0.04]], 1.5, 0.98),
  ...side([[-1.72, -0.5], [1.72, -0.5], [1.74, -0.36], [-1.74, -0.36]], 1.54, 0.4),
  ...loft(at(-1.05, 0.92, 0.16, 0.7), at(-0.62, 0.38, 0.72, 0.56), 0.2),
  ...loft(at(-0.66, 0.42, 0.72, 0.6), at(-0.58, 0.34, 0.8, 0.54), 1),
  // colunas
  ...[-1, 1].flatMap((z) => [
    ...bar([-0.12, 0.16, 0.71 * z], [-0.12, 0.74, 0.58 * z], 0.09, 0.06, 1),
    ...bar([0.92, 0.16, 0.7 * z], [0.4, 0.74, 0.58 * z], 0.08, 0.06, 1),
    ...bar([-1.05, 0.16, 0.7 * z], [-0.64, 0.74, 0.58 * z], 0.1, 0.06, 1),
    // vão da porta e maçaneta
    ...put(box(0.03, 0.5, 0.02, 0.1), [-0.12, -0.1, 0.755 * z]),
    ...put(box(0.2, 0.05, 0.03, 0.1), [-0.36, 0.04, 0.76 * z]),
    ...wheel(-1.05, 0.7 * z),
    ...wheel(1.05, 0.7 * z),
    ...put(box(0.06, 0.13, 0.32, 0.15), [1.75, -0.03, 0.5 * z]),
  ]),
  ...put(box(0.1, 0.14, 1.54, 0.35), [1.76, -0.32, 0]),
  ...put(box(0.1, 0.14, 1.54, 0.35), [-1.76, -0.32, 0]),
];

const contract: Mesh = [
  ...box(0.86, 1.08, 0.08, 1),
  ...[0.32, 0.12, -0.08].flatMap((y) => put(box(0.6, 0.08, 0.04, 0.15), [0, y, 0.05])),
  ...put(extrude(circle(0.12, 10), 0.08, 0.1), [0.22, -0.34, 0.06]),
];
const card: Mesh = [
  ...extrude(plate(1.24, 0.8, 0.1), 0.08, 1),
  ...put(box(1.22, 0.17, 0.03, 0.12), [0, 0.18, 0.05]),
  ...put(box(0.26, 0.17, 0.05, 0.35), [-0.36, -0.18, 0.05]),
];
const pin: Mesh = [
  ...put(ball(0.4, 0.5), [0, 0.18, 0]),
  ...put(loft(circle(0.35, 14, 0), circle(0.02, 14, 0.62), 0.5), [0, 0.02, 0], turn(Math.PI / 2, 0)),
  ...put(extrude(circle(0.2, 12), 0.2, 1), [0, 0.2, 0.36]),
];

const rock = 0.55; // o carro mostra a lateral e a frente; os itens encaram quem olha
// item, posição, distância até a base e ponto do carro em que se prende
const items: [Mesh, Vec, number, Vec][] = [
  [contract, [-1.4, 1.5, 0], 0.58, [-0.5, 0.78, 0]],
  [card, [0, 1.7, 0], 0.42, [-0.1, 0.78, 0]],
  [pin, [1.4, 1.5, 0], 0.62, [1.15, 0.12, 0]],
];
const facing = turn(0, rock - 0.12);
const mesh: Mesh = [
  ...car,
  ...items.flatMap(([item, p, low, to]) => [
    ...put(item, p, facing),
    ...bar([p[0], p[1] - low, 0], to, 0.05, 0.05, 0.3),
  ]),
  // sombra no chão
  { p: circle(1, 20).map(([x, z]) => [x * 2.05, -0.8, z * 1.05]), n: [0, 1, 0], tone: 1, ink: 0.16 },
];

export const createCar = (): Piece => ({
  fps: 24,
  scene: (w, h, { t }) => ({
    mesh: put(mesh, [0, -0.52, 0], turn(0.24, -rock + 0.2 * Math.sin(t * 0.4))),
    view: { cx: w / 2, cy: h / 2, scale: Math.min(w / 4.4, h / 3.8), dist: 10 },
  }),
});

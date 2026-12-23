import type { Piece } from "./engine";
import { bar, box, circle, extrude, plate, put, turn, type Mesh, type Vec } from "./solid";

// Capa do marketplace veterinário: celular em vista explodida, da tela (na frente) à tampa.
const GAP = 1.5;
const disc = (x: number, y: number, z: number, r: number, d: number, tone: number, ry = r): Mesh =>
  put(extrude(circle(1, 14).map(([a, b]) => [a * r, b * ry]), d, tone), [x, y, z]);
const slab = (tone: number) => extrude(plate(1.16, 2.3, 0.2), 0.06, tone);

// Lâminas finas e claras, com as peças em tom mais escuro: o que separa as camadas é o contorno, não a massa.
const layers: Mesh[] = [
  [
    ...slab(1.05),
    ...put(extrude(plate(1.0, 2.1, 0.13), 0.02, 1.0), [0, 0, 0.04]),
    // pata
    ...disc(0, -0.34, 0.07, 0.34, 0.03, 0.3, 0.28),
    ...[[-0.37, 0.14], [-0.145, 0.46], [0.145, 0.46], [0.37, 0.14]].flatMap(([x, y]) => disc(x, y, 0.07, 0.1, 0.03, 0.3, 0.18)),
  ],
  [
    ...slab(1),
    // processador, memória e bateria com a cruz
    ...put(box(0.44, 0.5, 0.08, 0.55), [-0.26, 0.72, 0.07]),
    ...put(box(0.3, 0.22, 0.06, 0.6), [0.29, 0.86, 0.06]),
    ...put(box(0.3, 0.2, 0.06, 0.6), [0.29, 0.57, 0.06]),
    ...put(extrude(plate(0.92, 1.32, 0.08), 0.1, 0.85), [0, -0.36, 0.08]),
    ...put(box(0.56, 0.16, 0.03, 0.25), [0, -0.36, 0.145]),
    ...put(box(0.16, 0.56, 0.03, 0.25), [0, -0.36, 0.145]),
  ],
  [
    ...slab(0.95),
    ...disc(-0.24, 0.72, 0.06, 0.22, 0.06, 0.55),
    ...disc(-0.24, 0.72, 0.1, 0.12, 0.04, 0.15),
    ...disc(-0.24, 0.2, 0.06, 0.22, 0.06, 0.55),
    ...disc(-0.24, 0.2, 0.1, 0.12, 0.04, 0.15),
    ...disc(0.28, 0.72, 0.06, 0.08, 0.04, 0.3),
  ],
];

const rods = ([[-0.42, 0.98], [0.42, -0.98]] as Vec[]).flatMap(([x, y]) => bar([x, y, -GAP], [x, y, GAP], 0.03, 0.03, 0.3));
const mesh = [...layers.flatMap((layer, i) => put(layer, [0, 0, (1 - i) * GAP])), ...rods];

export const createPhone = (): Piece => ({
  fps: 24,
  scene: (w, h, { t }) => ({
    mesh: put(mesh, [0, 0, 0], turn(0.3 + 0.03 * Math.sin(t * 0.5), -0.66 + 0.12 * Math.sin(t * 0.4))),
    view: { cx: w / 2, cy: h / 2, scale: Math.min(w / 3.9, h / 3.1), dist: 14 },
  }),
});

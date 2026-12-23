import type { Piece } from "./engine";
import { bar, box, put, turn, type Mesh, type Vec } from "./solid";

// Praça Milton Campos, em Betim: contorno em vigas de aço da antiga igreja matriz. Duas torres vazadas, a empena da nave
// com a cruz e a moldura da porta, sobre uma plataforma com degraus. Medidas tiradas de foto, com a coluna valendo 7.
const T = 0.24; // o mais fino que ainda não falha na célula ASCII
const COLUMN = 7;
const SIDE = 2.5; // lado do quadro no alto da torre
const NAVE = 2.8;
const STEEL = 0.62;

// Vigas em sequência; cada uma passa meia espessura do ponto, para fechar os cantos.
const beams = (points: Vec[], w = T): Mesh =>
  points.slice(1).flatMap((b, i) => {
    const a = points[i];
    const l = Math.hypot(...b.map((v, k) => v - a[k]));
    const over = b.map((v, k) => ((v - a[k]) / l) * w * 0.4);
    return bar(a.map((v, k) => v - over[k]), b.map((v, k) => v + over[k]), w, w, STEEL);
  });

// As colunas ficam no lado de fora; o quadro e o telhado avançam sobre a nave.
const tower = (side: number): Mesh => {
  const out = side * (NAVE + SIDE), inn = side * NAVE, z = SIDE / 2, y = COLUMN;
  const apex = [(out + inn) / 2, y + 1.75, 0];
  const corners = [[out, y, z], [out, y, -z], [inn, y, -z], [inn, y, z]];
  return [
    ...beams([[out, 0, z], [out, y, z]]),
    ...beams([[out, 0, -z], [out, y, -z]]),
    ...beams([...corners, corners[0]]),
    ...corners.flatMap((corner) => beams([corner, apex], T * 0.7)),
    ...beams([apex, [apex[0], y + 2.75, 0]], 0.17),
    ...beams([[out, T / 2, -z], [inn, T / 2, -z]], T * 0.8),
  ];
};

const back = -SIDE / 2;
const ridge = 6.5;
const mesh: Mesh = [
  ...tower(-1),
  ...tower(1),
  ...beams([[-NAVE, 0, back], [-NAVE, 5, back], [0, ridge, back], [NAVE, 5, back], [NAVE, 0, back]]),
  ...beams([[0, ridge, back], [0, ridge + 1.5, back]], 0.2),
  ...beams([[-0.45, ridge + 1.05, back], [0.45, ridge + 1.05, back]], 0.2),
  ...beams([[-0.75, 0.1, back], [-0.75, 2.05, back], [0.75, 2.05, back], [0.75, 0.1, back]], T * 0.85),
  ...put(box(1.9, 0.24, 0.8, 0.9), [0, 0.12, back]),
  ...[0, 1, 2, 3].flatMap((i) => put(box(11.4 + i * 0.8, 0.24, 3.8 + i * 1, 0.97), [0, -0.12 - i * 0.24, 0.2])),
];
// A luz de solid.ts supõe peças de poucas unidades.
const small: Mesh = mesh.map((f) => ({ ...f, p: f.p.map((p) => p.map((v) => v * 0.3)) }));

// Frame.progress é a revelação (0..1).
export const createMonument = (): Piece => ({
  fps: 20,
  progress: 1,
  drag: "spring",
  // Quase sem perspectiva, para as duas torres ficarem do mesmo tamanho, como são; de três quartos e um pouco de baixo.
  scene: (w, h, { t, progress, tap }) => ({
    mesh: put(small, [0, -0.52, 0], turn(-0.2 + (tap?.tilt ?? 0) * 0.5, 0.5 + 0.08 * Math.sin(t * 0.3) + (tap?.spin ?? 0))),
    view: { cx: w / 2, cy: h * 0.74, scale: Math.min(w / 4.4, h / 3.9), dist: 40 },
    reveal: progress,
  }),
});

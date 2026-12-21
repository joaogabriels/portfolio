import type { DiagramId } from "../../content/site.ts";
import { CH, CW, gray, type Piece } from "./engine";

export type Drawn = Extract<DiagramId, "screen">;

const INK = gray(0.08);

type G = CanvasRenderingContext2D;
type Point = [number, number];

// Coordenadas em células de caractere. Vertical cobre duas colunas inteiras ("||") e
// horizontal se divide entre duas linhas ("-" em cima e embaixo): o contorno não serrilha.
function path(g: G, points: Point[], width = 13, color = INK) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = "miter";
  g.beginPath();
  for (const [c, r] of points) g.lineTo(c * CW, r * CH);
  if (points.length > 2 && points[0].join() === points.at(-1)!.join()) g.closePath();
  g.stroke();
}

const rect = (g: G, l: number, t: number, r: number, b: number, width?: number) =>
  path(g, [[l, t], [r, t], [r, b], [l, b], [l, t]], width);

function dot(g: G, x: number, y: number, radius: number) {
  g.fillStyle = INK;
  g.beginPath();
  g.arc(x, y, radius, 0, Math.PI * 2);
  g.fill();
}

// Balão com rabicho embaixo, do lado de quem fala; o contorno branco abre a folga na janela.
function balloon(g: G, l: number, t: number, w: number, tail: "left" | "right") {
  const r = l + w;
  const b = t + 7;
  const shape: Point[] = [[l, t], [r, t], [r, b], [l, b], [l, t]];
  // rabicho: parede reta do lado de fora e uma diagonal fina de um traço só
  const [wall, inner] = tail === "left" ? [l + 4, l + 11] : [r - 4, r - 11];
  const trace = (points: Point[]) => {
    g.beginPath();
    for (const [c, row] of points) g.lineTo(c * CW, row * CH);
    g.closePath();
  };
  g.fillStyle = g.strokeStyle = gray(1);
  g.lineWidth = 44;
  g.lineJoin = "miter";
  for (const points of [shape, [[wall, b], [inner, b], [wall, b + 4]] as Point[]]) {
    trace(points);
    g.stroke();
    g.fill();
  }
  path(g, shape);
  g.fillRect(Math.min(wall, inner) * CW, (b - 1) * CH, 7 * CW, 2 * CH); // abre a base do rabicho
  path(g, [[wall, b - 0.5], [wall, b + 4]]);
  path(g, [[wall, b + 4], [inner + (tail === "left" ? 0.5 : -0.5), b]], 6);
  // duas linhas de texto, leves
  g.fillStyle = gray(0.45);
  g.fillRect((l + 4) * CW, (t + 2) * CH + 3, (w - 8) * CW, 5);
  g.fillRect((l + 4) * CW, (t + 4) * CH + 3, Math.round((w - 8) * 0.6) * CW, 5);
}

// progress é quanto do gráfico já foi traçado.
function screen(g: G, cols: number, rows: number, progress: number) {
  const m = Math.round(cols * 0.075); // margem de ~40px no painel de 540px
  const top = Math.round(rows * 0.07);
  const [l, r] = [m, cols - m];
  const small = rows < 48; // telefone: sem colunas e balões menos escalonados
  const offset = small ? 3 : 5;
  const base = Math.min(Math.round(rows * 0.66), rows - offset - (small ? 12 : 13));
  const bar = top + (small ? 4 : 5);

  // janela do navegador
  rect(g, l, top, r, base);
  path(g, [[l, bar], [r, bar]], 9);
  // um ponto por célula: sai como um único glifo
  for (let i = 0; i < 3; i++) dot(g, (l + 4.5 + i * 4) * CW, (top + (small ? 2 : 2.5)) * CH, 4);

  // eixo, colunas ao fundo e linha que sobe
  const [x0, x1, y0, y1] = [l + 6, r - 5, base - 5, bar + (small ? 3 : 4)];
  path(g, [[x0, y1], [x0, y0], [x1, y0]], 9);
  const step = (x1 - x0 - 4) / 4;
  (small ? [] : [0.2, 0.34, 0.28, 0.5]).forEach((v, i) => {
    const c = Math.round(x0 + 4 + i * step);
    const h = Math.round((y0 - y1) * v);
    path(g, [[c, y0], [c, y0 - h], [c + Math.round(step) - 4, y0 - h], [c + Math.round(step) - 4, y0]], 7, gray(0.3));
  });
  const points = [0.3, 0.55, 0.48, 0.74, 0.97].map((v, i): Point => [x0 + 3 + (i * (x1 - x0 - 6)) / 4, y0 - (y0 - y1) * v]);
  const traced = progress * (points.length - 1);
  const line = points.filter((_, i) => i <= traced);
  const next = points[line.length];
  if (next) {
    const last = line.at(-1)!;
    const k = traced % 1;
    line.push([last[0] + (next[0] - last[0]) * k, last[1] + (next[1] - last[1]) * k]);
  }
  path(g, line, 9);
  for (const [c, row] of line) dot(g, c * CW, row * CH, 9);

  // conversa, sobrepondo só a borda de baixo da janela
  const w = Math.round((r - l) * 0.47);
  balloon(g, l - 1, base - 2, w, "left");
  balloon(g, r + 1 - w, base + offset, w, "right");
}

export const createDiagram = (id: Drawn): Piece => ({
  fps: 1000 / 70,
  progress: 1,
  options: ({ t }) => ({ seed: Math.floor(t * 6), gain: 1.1 }),
  draw(g, w, h, { progress }) {
    ({ screen })[id](g, Math.floor(w / CW), Math.floor(h / CH), progress);
  },
});

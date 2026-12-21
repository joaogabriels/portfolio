import type { DiagramId } from "../../content/site.ts";
import { gray, type Piece } from "./engine";

export type Drawn = Extract<DiagramId, "screen">;

const INK = gray(0.06);
const AIR = gray(1);

type G = CanvasRenderingContext2D;

function box(g: G, x: number, y: number, w: number, h: number, r: number, fill: string, line = 0) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  if (line) {
    g.strokeStyle = INK;
    g.lineWidth = line;
    g.stroke();
  }
}

// Balão com rabicho apontando para dentro da tela; o halo branco o separa do que está atrás.
function balloon(g: G, x: number, y: number, w: number, h: number, up: boolean, fill: string) {
  const r = 40;
  const base = up ? y : y + h;
  const tip = base + (up ? -44 : 44);
  const tx = up ? x + 70 : x + w - 70;
  const path = new Path2D();
  path.roundRect(x, y, w, h, r);
  path.moveTo(tx - 30, base);
  path.lineTo(tx + (up ? -34 : 34), tip);
  path.lineTo(tx + 30, base);
  path.closePath();
  g.strokeStyle = AIR;
  g.lineWidth = 56;
  g.stroke(path);
  if (fill === AIR) {
    g.strokeStyle = INK;
    g.lineWidth = 34;
    g.stroke(path);
  }
  g.fillStyle = fill;
  g.fill(path);
}

// Desenho em 500 x 600 (a proporção do painel). progress é quanto do gráfico já foi traçado.
function screen(g: G, progress: number) {
  // pé e base
  g.fillStyle = INK;
  g.beginPath();
  g.moveTo(216, 470);
  g.lineTo(284, 470);
  g.lineTo(304, 540);
  g.lineTo(196, 540);
  g.fill();
  box(g, 130, 536, 240, 28, 8, INK);

  // monitor com a barra de endereço do navegador
  box(g, 30, 76, 440, 400, 24, AIR, 18);
  g.fillStyle = INK;
  g.fillRect(30, 76, 440, 66);

  const points = [[68, 432], [178, 316], [270, 360], [424, 208]];
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = lengths.reduce((a, b) => a + b) * progress;
  g.strokeStyle = INK;
  g.lineWidth = 24;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(points[0][0], points[0][1]);
  let end = points[0];
  for (let i = 0; i < lengths.length && left > 0; i++) {
    const k = Math.min(1, left / lengths[i]);
    const [a, b] = [points[i], points[i + 1]];
    end = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    g.lineTo(end[0], end[1]);
    left -= lengths[i];
  }
  g.stroke();
  box(g, end[0] - 25, end[1] - 25, 50, 50, 25, INK);

  // conversa: uma fala cheia e uma resposta clara, as duas saindo da moldura
  balloon(g, 18, 22, 252, 140, false, INK);
  for (const x of [80, 144, 208]) box(g, x - 20, 72, 40, 40, 20, AIR);
  balloon(g, 252, 368, 232, 132, true, AIR);
  g.fillStyle = INK;
  g.fillRect(286, 408, 166, 22);
  g.fillRect(286, 450, 108, 22);
}

export const createDiagram = (id: Drawn): Piece => ({
  fps: 1000 / 70,
  progress: 1,
  options: ({ t }) => ({ seed: Math.floor(t * 6), solid: 0.8 }),
  draw(g, w, h, { progress }) {
    const s = Math.min(w / 500, h / 600);
    g.translate((w - 500 * s) / 2, (h - 600 * s) / 2);
    g.scale(s, s);
    ({ screen })[id](g, progress);
  },
});

import { gray } from "./engine";

// Primitivas comuns às capas de projeto.
export const INK = gray(0.06);
export const AIR = gray(1);

export type G = CanvasRenderingContext2D;

export function shape(g: G, x: number, y: number, w: number, h: number, r: number, fill: string, line = 0) {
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

export const dot = (g: G, x: number, y: number, rx: number, ry: number, fill: string) => {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, 7);
  g.fillStyle = fill;
  g.fill();
};

import { gray, type Piece } from "./engine";

// Capa do marketplace veterinário: celular em vista explodida. Só scripts/render-covers.mjs a desenha.
const INK = gray(0.06);
const AIR = gray(1);

type G = CanvasRenderingContext2D;

const W = 132;
const H = 232;

function shape(g: G, x: number, y: number, w: number, h: number, r: number, fill: string, line = 0) {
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

const dot = (g: G, x: number, y: number, rx: number, ry: number, fill: string) => {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, 7);
  g.fillStyle = fill;
  g.fill();
};

// Da frente para o fundo: tela, placa, bateria, tampa. Silhuetas cheias; linha só onde há vazio.
const parts: ((g: G) => void)[] = [
  (g) => {
    shape(g, 0, 0, W, H, 24, AIR, 10);
    shape(g, 40, 6, 52, 18, 8, INK);
    // pata
    g.beginPath();
    g.moveTo(66, 122);
    g.bezierCurveTo(96, 122, 126, 176, 104, 194);
    g.bezierCurveTo(90, 204, 80, 188, 66, 188);
    g.bezierCurveTo(52, 188, 42, 204, 28, 194);
    g.bezierCurveTo(6, 176, 36, 122, 66, 122);
    g.fillStyle = INK;
    g.fill();
    for (const [x, y] of [[23, 108], [47, 66], [85, 66], [109, 108]]) dot(g, x, y, 14, 23, INK);
  },
  (g) => {
    shape(g, 0, 0, W, H, 20, AIR, 8);
    shape(g, 24, 28, 84, 68, 6, INK);
    shape(g, 24, 128, 34, 76, 6, INK);
    shape(g, 74, 128, 34, 34, 6, INK);
    g.fillStyle = INK;
    for (const [x, y, w, h] of [[62, 96, 9, 100], [62, 188, 50, 9]]) g.fillRect(x, y, w, h);
  },
  (g) => {
    shape(g, 40, 2, 52, 24, 4, INK);
    shape(g, 2, 22, W - 4, H - 26, 16, INK);
    g.fillStyle = AIR;
    g.fillRect(34, 112, 64, 20);
    g.fillRect(56, 82, 20, 80);
  },
  (g) => {
    shape(g, 0, 0, W, H, 24, AIR, 8);
    // duas lentes grandes: a silhueta que identifica a traseira
    for (const y of [46, 108]) {
      dot(g, 48, y, 33, 28, INK);
      dot(g, 48, y, 13, 11, AIR);
    }
  },
];

// Desenho em 500 x 375 (4:3): as peças sobem em degraus ao longo do eixo da explosão.
export const createPhoneCover = (): Piece => ({
  fps: 1,
  options: () => ({ solid: 0.8 }),
  draw(g, w, h) {
    const s = Math.min(w / 500, h / 375) * 0.93; // respiro dentro do cartão
    g.translate((w - 500 * s) / 2, (h - 375 * s) / 2);
    g.scale(s, s);
    const SX = 0.74;
    const at = (i: number) => [8 + i * 128, 108 - i * 30] as const;

    // eixos da explosão, atrás das peças
    g.strokeStyle = INK;
    g.lineWidth = 3;
    for (const [u, v] of [[0, 0], [W, H]]) {
      const [x0, y0] = at(0);
      const [x1, y1] = at(3);
      const dx = x1 - x0;
      const dy = y1 - y0;
      g.beginPath();
      g.moveTo(x0 + u * SX - dx * 0.1, y0 + v - dy * 0.1);
      g.lineTo(x1 + u * SX + dx * 0.1, y1 + v + dy * 0.1);
      g.stroke();
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      g.save();
      g.translate(...at(i));
      g.scale(SX, 1);
      parts[i](g);
      g.restore();
    }
  },
});

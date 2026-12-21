import type { Piece } from "./engine";
import { AIR, INK, dot, shape, type G } from "./shapes";

// Capa da gestão de locadoras: carro de perfil ligado a contrato, cobrança e rastreador. Só scripts/render-covers.mjs a desenha.
function path(g: G, d: string, fill: string, line = 0) {
  const p = new Path2D(d);
  g.fillStyle = fill;
  g.fill(p);
  if (line) {
    g.strokeStyle = INK;
    g.lineWidth = line;
    g.lineJoin = "round";
    g.stroke(p);
  }
}

function line(g: G, width: number, ...points: number[]) {
  g.strokeStyle = INK;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  g.stroke();
}

function car(g: G) {
  path(
    g,
    "M30 318 L30 274 Q32 254 62 249 L122 240 L172 196 Q182 188 198 188 L300 188 Q318 188 332 200 L382 240 L446 250 Q470 255 470 278 L470 318 L426 318 A46 46 0 0 0 334 318 L166 318 A46 46 0 0 0 74 318 Z",
    AIR,
    8,
  );
  // vidros
  path(g, "M146 240 L188 204 L234 204 L234 240 Z", INK);
  path(g, "M256 204 L304 204 L354 240 L256 240 Z", INK);
  line(g, 4, 245, 248, 245, 316);
  shape(g, 204, 262, 30, 10, 4, INK);
  shape(g, 440, 266, 30, 18, 4, INK);
  shape(g, 30, 266, 26, 18, 4, INK);
  for (const x of [120, 380]) {
    dot(g, x, 320, 39, 39, AIR);
    g.strokeStyle = INK;
    g.lineWidth = 13;
    g.beginPath();
    g.arc(x, 320, 34, 0, 7);
    g.stroke();
    dot(g, x, 320, 13, 13, INK);
  }
}

function contract(g: G) {
  path(g, "M38 14 L120 14 L148 44 L148 146 L38 146 Z", AIR, 8);
  path(g, "M118 16 L118 46 L146 46 Z", INK);
  for (const [y, w] of [[62, 80], [86, 80]]) shape(g, 54, y, w, 9, 2, INK);
  // linha de assinatura e selo
  shape(g, 54, 120, 44, 8, 2, INK);
  dot(g, 122, 119, 14, 14, INK);
}

function billing(g: G) {
  shape(g, 170, 30, 144, 108, 14, AIR, 8);
  shape(g, 174, 50, 136, 22, 0, INK);
  shape(g, 188, 94, 30, 24, 4, INK);
  for (const x of [240, 266, 288]) shape(g, x, 102, 14, 16, 2, INK);
}

function tracker(g: G) {
  path(g, "M412 148 C400 118 372 100 372 68 A40 40 0 0 1 452 68 C452 100 424 118 412 148 Z", AIR, 9);
  dot(g, 412, 68, 17, 17, INK);
  // sinal
  g.strokeStyle = INK;
  g.lineWidth = 7;
  for (const a of [0, Math.PI]) {
    g.beginPath();
    g.arc(412, 68, 64, a - 0.62, a + 0.62);
    g.stroke();
  }
}

// Desenho em 500 x 375 (4:3).
export const createCarCover = (): Piece => ({
  fps: 1,
  options: () => ({ solid: 0.8 }),
  draw(g, w, h) {
    const s = Math.min(w / 500, h / 375) * 0.95;
    g.translate((w - 500 * s) / 2, (h - 375 * s) / 2);
    g.scale(s, s);
    // ligações
    line(g, 4, 93, 146, 93, 172, 206, 190);
    line(g, 4, 242, 138, 242, 188);
    line(g, 4, 412, 148, 412, 172, 296, 190);
    car(g);
    contract(g);
    billing(g);
    tracker(g);
  },
});

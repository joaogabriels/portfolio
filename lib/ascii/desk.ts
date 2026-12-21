import type { Piece } from "./engine";
import { AIR, INK, dot, shape, type G } from "./shapes";

// Capa da operação de CRM: núcleo ligando suporte, funil e conversa. Só scripts/render-covers.mjs a desenha.
function stroke(g: G, width: number, d: string) {
  g.strokeStyle = INK;
  g.lineWidth = width;
  g.lineJoin = "round";
  g.stroke(new Path2D(d));
}

function headset(g: G) {
  stroke(g, 20, "M32 118 L32 96 C32 -2 180 -2 180 96 L180 118");
  shape(g, 16, 102, 38, 70, 16, AIR, 8);
  shape(g, 158, 102, 38, 70, 16, AIR, 8);
  shape(g, 40, 116, 16, 42, 6, INK);
  shape(g, 156, 116, 16, 42, 6, INK);
  stroke(g, 11, "M177 170 C177 204 152 206 126 204");
  shape(g, 78, 188, 52, 34, 14, INK);
}

function board(g: G) {
  shape(g, 322, 8, 170, 160, 12, AIR, 8);
  // funil em três estágios
  for (const [y, top, bottom] of [[30, 138, 110], [74, 100, 72], [118, 62, 34]]) {
    g.beginPath();
    g.moveTo(407 - top / 2, y);
    g.lineTo(407 + top / 2, y);
    g.lineTo(407 + bottom / 2, y + 30);
    g.lineTo(407 - bottom / 2, y + 30);
    g.fillStyle = INK;
    g.fill();
  }
}

function chat(g: G) {
  g.lineJoin = "round";
  const bubble = (d: string, fill: string) => {
    g.fillStyle = fill;
    g.fill(new Path2D(d));
    stroke(g, 8, d);
  };
  bubble("M150 270 H290 Q302 270 302 282 V326 Q302 338 290 338 H196 L158 368 L166 338 H150 Q138 338 138 326 V282 Q138 270 150 270 Z", AIR);
  for (const x of [180, 220, 260]) dot(g, x, 304, 11, 11, INK);
  bubble("M332 304 H428 Q438 304 438 314 V342 Q438 352 428 352 H424 L440 374 L400 352 H332 Q322 352 322 342 V314 Q322 304 332 304 Z", INK);
}

// núcleo plano: anel e centro, com vazio em volta
function core(g: G) {
  dot(g, 250, 196, 42, 42, INK);
  dot(g, 250, 196, 32, 32, AIR);
  dot(g, 250, 196, 17, 17, INK);
}

// Desenho em 500 x 375 (4:3).
export const createDeskCover = (): Piece => ({
  fps: 1,
  options: () => ({ solid: 0.8 }),
  draw(g, w, h) {
    const s = Math.min(w / 500, h / 375) * 0.93;
    g.translate((w - 500 * s) / 2, (h - 375 * s) / 2);
    g.scale(s, s);
    // ligações
    for (const d of ["M150 140 L206 172", "M326 148 L292 174", "M250 242 V270"]) stroke(g, 4, d);
    core(g);
    g.save();
    g.translate(8, 12);
    g.scale(0.78, 0.78);
    headset(g);
    g.restore();
    board(g);
    g.translate(-4, 2);
    g.scale(1.02, 0.99);
    chat(g);
  },
});

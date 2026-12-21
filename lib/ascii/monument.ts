import { gray, hash, type Piece } from "./engine";

// Frame.progress é a revelação (0..1).
export const createMonument = (): Piece => ({
  fps: 1000 / 70,
  progress: 1,
  options: ({ t, progress }) => ({ seed: Math.floor(t * 6), reveal: progress, gain: 1.1 }),
  draw(g, w, h, { t }) {
    const INK = gray(0.08);
    const X = (f: number) => f * w, Y = (f: number) => f * h, S = h / 560;
    const ground = Y(0.9);
    g.lineCap = "butt";
    g.lineJoin = "miter";
    const cloud = (x: number, y: number, s: number) => {
      g.fillStyle = gray(0.6);
      g.fillRect(x, y, 220 * s, 10 * s);
      g.fillRect(x + 40 * s, y - 10 * s, 130 * s, 10 * s);
      g.fillRect(x + 70 * s, y - 20 * s, 60 * s, 10 * s);
    };
    const drift = (x0: number, sp: number) => ((x0 + t * sp) % (w + 600)) - 300;
    cloud(drift(X(0.06), 6), Y(0.2), S * 0.9);
    cloud(drift(X(0.78), 4), Y(0.32), S * 0.6);
    g.strokeStyle = INK;
    g.lineCap = "round";
    g.lineJoin = "round";
    for (let k = 0; k < 7; k++) {
      const sp = 22 + 14 * hash(k, 7, 2);
      const bx = ((hash(k, 1, 2) * (w + 300) + t * sp) % (w + 300)) - 150;
      const by = Y(0.06 + 0.2 * hash(k, 2, 2)) + Math.sin(t * 0.8 + k) * 10 * S;
      const s = (1.5 + 0.9 * hash(k, 3, 2)) * S;
      const flap = Math.sin(t * (7 + (k % 3)) + k * 1.7);
      g.lineWidth = 2.6 * s;
      g.beginPath();
      g.moveTo(bx - 16 * s, by - 6 * s * flap);
      g.quadraticCurveTo(bx - 7 * s, by - 9 * s * flap - 3 * s, bx, by + 2 * s);
      g.quadraticCurveTo(bx + 7 * s, by - 9 * s * flap - 3 * s, bx + 16 * s, by - 6 * s * flap);
      g.stroke();
    }
    g.lineCap = "butt";
    g.lineJoin = "miter";
    const L = 15 * S;
    const beam = (x1: number, y1: number, x2: number, y2: number, lw: number) => {
      g.strokeStyle = INK;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    };
    const tower = (bx: number, tx: number, ty: number, dir: number) => {
      beam(bx, ground, tx, ty, L);
      const fw = 120 * S, fx = tx + dir * fw * 0.42;
      beam(tx - L * 0.4 * dir, ty, tx + dir * fw, ty + 6 * S * dir, L * 0.8);
      const ax = fx, ay = ty - 70 * S;
      beam(tx, ty, ax, ay, L * 0.7);
      beam(tx + dir * fw, ty + 6 * S * dir, ax, ay, L * 0.7);
      beam(ax, ay + 4, ax, ay - 44 * S, 5 * S);
      g.strokeStyle = INK;
      g.lineWidth = L * 0.5;
      g.beginPath();
      g.moveTo(fx - 28 * S, ty + 10 * S);
      g.lineTo(fx + 28 * S, ty + 10 * S);
      g.lineTo(fx + 2 * S, ty + 52 * S);
      g.closePath();
      g.stroke();
    };
    tower(X(0.32), X(0.345), Y(0.34), 1);
    tower(X(0.665), X(0.65), Y(0.46), 1);
    const x0 = X(0.415), x1 = X(0.6), xs = Y(0.54), px = X(0.5075), py = Y(0.4);
    g.strokeStyle = INK;
    g.lineWidth = 15 * S;
    g.beginPath();
    g.moveTo(x0, ground);
    g.lineTo(x0, xs);
    g.lineTo(px, py);
    g.lineTo(x1, xs);
    g.lineTo(x1, ground);
    g.stroke();
    g.fillStyle = INK;
    g.fillRect(px - 4 * S, py - 60 * S, 8 * S, 60 * S);
    g.fillRect(px - 20 * S, py - 44 * S, 40 * S, 8 * S);
    g.strokeStyle = INK;
    g.lineWidth = 11 * S;
    g.strokeRect(X(0.475), Y(0.7), X(0.065), ground - Y(0.7));
    g.fillStyle = INK;
    g.fillRect(X(0.22), ground, X(0.56), 5 * S);
    for (const [a, b, y] of [[0.25, 0.75, 0.93], [0.28, 0.72, 0.96], [0.31, 0.69, 0.99]]) {
      g.fillRect(X(a), Y(y), X(b - a), 4 * S);
    }
  },
});

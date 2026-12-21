import { gray, sans, type Piece } from "./engine";

// Frame.progress é a revelação (0..1).
export const createNumeral = (n: number): Piece => ({
  fps: 1000 / 80,
  progress: 1,
  options: ({ t, progress }) => ({ seed: Math.floor(t * 8), reveal: Math.min(1, progress * 1.15), solid: 0.8 }),
  draw(g, w, h) {
    g.strokeStyle = gray(0.78);
    g.lineWidth = 1.5;
    for (let y = 8; y < h; y += 9) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w * 0.92, y);
      g.stroke();
    }
    g.font = `700 ${Math.round(h * 0.98)}px ${sans()}`;
    g.textBaseline = "alphabetic";
    g.textAlign = "left";
    g.fillStyle = gray(0.08);
    g.fillText(`0${n}`, 6, h * 0.86);
  },
});

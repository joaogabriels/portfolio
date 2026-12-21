// Porte de drawIntro em docs/design/reference/index.html.
import { atlas, fit, fontFamily, hash } from "./engine";

export const INTRO_MS = 2600;
const CW = 12;
const CH = 18;
const PX = 13;

export function drawIntro(c: HTMLCanvasElement, ms: number) {
  const f = fit(c);
  if (!f) return;
  const { ctx, w, h, dpr } = f;
  const cols = Math.ceil(w / CW);
  const rows = Math.ceil(h / CH);
  const p = Math.min(1, ms / INTRO_MS);
  const q = Math.max(0, (p - 0.36) / 0.64);
  const reveal = (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2) * 1.2 - 0.1;
  const at = atlas(CW, CH, PX, dpr);
  const chars = Object.keys(at.idx).length; // a ordem das chaves é a das colunas
  ctx.clearRect(0, 0, w, h);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const th = 0.8 * hash(x, y, 1) + 0.2 * (1 - y / rows);
      if (th < reveal) continue;
      ctx.fillStyle = "#f5fbff";
      ctx.fillRect(x * CW, y * CH, CW + 1, CH + 1);
      const sp = 900 + hash(x, 0, 2) * 1400;
      const head = ((hash(x, 0, 3) + ms / sp) % 1) * rows * 1.5;
      const dist = head - y;
      let a = 0;
      if (dist >= 0 && dist < 10) a = 1 - dist / 10;
      if (th - reveal < 0.08) a = Math.max(a, 0.85);
      if (a < 0.1) continue;
      const i = 1 + ((Math.random() * (chars - 1)) | 0); // coluna 0 é o espaço
      ctx.drawImage(at.canvas, i * CW * at.dpr, Math.round(a * 10) * CH * at.dpr, CW * at.dpr, CH * at.dpr, x * CW, y * CH, CW, CH);
    }
  }
  if (p < 0.4) {
    const label = "CARREGANDO  " + String(Math.round((p / 0.4) * 100)).padStart(3, "0") + "%";
    ctx.font = `600 14px ${fontFamily("--font-jetbrains-mono", "ui-monospace, monospace")}`;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = "#f5fbff";
    ctx.fillRect(w / 2 - tw / 2 - 24, h / 2 - 26, tw + 48, 52);
    ctx.fillStyle = "rgba(14, 150, 249, 0.30)";
    ctx.fillRect(w / 2 - tw / 2 - 10, h / 2, tw + 20, 10);
    ctx.fillStyle = "#05263d";
    ctx.textBaseline = "middle";
    ctx.fillText(label, w / 2 - tw / 2, h / 2 + 1);
  }
}

// Porte de drawIntro em docs/design/reference/index.html. drawIntro roda no worker e, sem ele, na thread principal.
import { CHARS, hash, mono, type Context2D } from "./engine";

export const INTRO_MS = 1500;
const CW = 12;
const CH = 18;
const PX = 13;
const PAD = 2;

export type Size = { w: number; h: number; dpr: number };
export type IntroAssets = {
  glyphs: CanvasImageSource;
  chars: number;
  labels: CanvasImageSource; // uma linha "CARREGANDO  000%" por porcentagem, porque o worker não tem as fontes
  tw: number;
  sw: number;
  sh: number;
};

export const loadIntroFont = () => document.fonts.load(`600 14px ${mono()}`);

export const sizeOf = (c: HTMLCanvasElement): Size => ({
  w: c.clientWidth,
  h: c.clientHeight,
  dpr: Math.min(2, window.devicePixelRatio || 1),
});

// canto do rótulo em pixels do dispositivo
const origin = ({ w, h, dpr }: Size, tw: number) => [(w / 2 - tw / 2 - PAD) * dpr, (h / 2 - 11) * dpr];

export function introAssets(size: Size): IntroAssets & { glyphs: HTMLCanvasElement; labels: HTMLCanvasElement } {
  const { dpr } = size;
  // Uma linha por opacidade, de 0 a 10.
  const glyphs = document.createElement("canvas");
  glyphs.width = Math.ceil(CHARS.length * CW * dpr);
  glyphs.height = Math.ceil(11 * CH * dpr);
  const a = glyphs.getContext("2d")!;
  a.scale(dpr, dpr);
  a.font = `600 ${PX}px ${mono()}`;
  a.textAlign = "center";
  a.textBaseline = "middle";
  for (let l = 0; l <= 10; l++) {
    a.fillStyle = `rgba(0, 105, 180, ${0.26 + 0.074 * l})`;
    for (let i = 0; i < CHARS.length; i++) a.fillText(CHARS[i], i * CW + CW / 2, l * CH + CH / 2 + 0.5);
  }
  const font = `600 14px ${mono()}`;
  const labels = document.createElement("canvas");
  const g = labels.getContext("2d")!;
  g.font = font;
  const tw = g.measureText("CARREGANDO  000%").width; // mono: a largura não muda
  const sw = Math.ceil((tw + 2 * PAD) * dpr) + 1;
  const sh = Math.ceil(24 * dpr) + 1;
  labels.width = sw;
  labels.height = sh * 101;
  g.font = font;
  g.fillStyle = "#05263d";
  g.textBaseline = "middle";
  // A fração de pixel da posição vai no desenho, para a cópia cair em pixel inteiro sem borrar.
  const [fx, fy] = origin(size, tw).map((v) => v - Math.floor(v));
  for (let i = 0; i <= 100; i++) {
    g.setTransform(dpr, 0, 0, dpr, fx, i * sh + fy);
    g.fillText("CARREGANDO  " + String(i).padStart(3, "0") + "%", PAD, 12);
  }
  return { glyphs, chars: CHARS.length, labels, tw, sw, sh };
}

export function drawIntro(ctx: Context2D, size: Size, { glyphs, chars, labels, tw, sw, sh }: IntroAssets, ms: number) {
  const { w, h, dpr } = size;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = Math.ceil(w / CW);
  const rows = Math.ceil(h / CH);
  const p = Math.min(1, ms / INTRO_MS);
  const q = Math.max(0, (p - 0.36) / 0.64);
  const reveal = (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2) * 1.2 - 0.1;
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
      ctx.drawImage(glyphs, i * CW * dpr, Math.round(a * 10) * CH * dpr, CW * dpr, CH * dpr, x * CW, y * CH, CW, CH);
    }
  }
  if (p < 0.4) {
    ctx.fillStyle = "#f5fbff";
    ctx.fillRect(w / 2 - tw / 2 - 24, h / 2 - 26, tw + 48, 52);
    const [x, y] = origin(size, tw).map(Math.floor);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(labels, 0, Math.round((p / 0.4) * 100) * sh, sw, sh, x, y, sw, sh);
  }
}

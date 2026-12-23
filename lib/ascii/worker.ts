// Tira da thread principal o desenho da abertura e os quadros dos desenhos. As fontes ficam lá: chegam prontas em bitmaps.
import { paint, type Glyphs, type Context2D, type Frame, type Piece } from "./engine";
import { drawIntro, INTRO_MS, type IntroAssets, type Size } from "./intro";
import { pieces, type PieceName } from "./pieces";

export type Request =
  | { type: "intro"; canvas: OffscreenCanvas; assets: IntroAssets; size: Size; startAt: number }
  | { type: "size"; size: Size }
  | { type: "piece"; name: PieceName }
  | { type: "glyphs"; glyphs: Glyphs }
  | { type: "frame"; size: Size; frame: Frame };

let size: Size;
let glyphs: Glyphs;
let piece: Piece; // os rótulos são do overlay, que fica na thread principal
let surface: [OffscreenCanvas, Context2D] | undefined;

// startAt é absoluto (timeOrigin + now), porque cada thread tem o seu relógio.
function intro(canvas: OffscreenCanvas, assets: IntroAssets, startAt: number) {
  const ctx = canvas.getContext("2d")!;
  let last = -Infinity;
  let frames = 0;
  const loop = (now: number) => {
    const ms = Math.max(0, performance.timeOrigin + now - startAt);
    if (ms >= INTRO_MS) return self.postMessage("done");
    requestAnimationFrame(loop);
    // No quadro seguinte ao primeiro desenho, ele já chegou à tela.
    if (frames === 1) {
      frames++;
      self.postMessage("drawn");
    }
    if (now - last < 40) return;
    last = now;
    frames ||= 1;
    const W = Math.round(size.w * size.dpr);
    const H = Math.round(size.h * size.dpr);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    drawIntro(ctx, size, assets, ms);
  };
  requestAnimationFrame(loop);
}

self.onmessage = ({ data }: MessageEvent<Request>) => {
  if (data.type === "intro") {
    size = data.size;
    intro(data.canvas, data.assets, data.startAt);
  } else if (data.type === "size") {
    size = data.size;
  } else if (data.type === "piece") {
    piece = pieces[data.name]([]);
  } else if (data.type === "glyphs") {
    glyphs = data.glyphs;
  } else {
    const { w, h, dpr } = data.size;
    if (!surface) {
      const out = new OffscreenCanvas(1, 1);
      surface = [out, out.getContext("2d")!];
    }
    const [out, ctx] = surface;
    out.width = Math.round(w * dpr);
    out.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(ctx, piece, glyphs, data.size, data.frame);
    const bitmap = out.transferToImageBitmap();
    self.postMessage({ bitmap, size: data.size, frame: data.frame }, { transfer: [bitmap] });
  }
};

self.postMessage("ready");

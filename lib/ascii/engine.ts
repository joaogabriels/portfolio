// Porte de docs/design/reference/index.html; as fórmulas são as da referência.

import type { Request } from "./worker";

export type Frame = { t: number; progress: number };

export type Piece = {
  fps: number;
  progress?: number; // valor inicial de Frame.progress
  draw(g: CanvasRenderingContext2D, w: number, h: number, f: Frame): void; // imagem de luminância
  overlay?(ctx: CanvasRenderingContext2D, w: number, h: number, f: Frame): void; // rótulos e anel
  options?(f: Frame): { seed?: number; reveal?: number; gain?: number; solid?: number };
};

export type Context2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export const CW = 7;
export const CH = 11;
const PX = 10;
const RAMP = " .,:;-~=+*xoO#%@";
const CHARS = RAMP + "|/\\_^";

export function hash(x: number, y: number, s: number) {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

export function gray(v: number) {
  const c = Math.round(Math.max(0, Math.min(1, v)) * 255);
  return `rgb(${c},${c},${c})`;
}

export function smoothstep(a: number, b: number, x: number) {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
}

const isEdge = (d: number, gx: number, gy: number) => Math.hypot(gx, gy) / 4 > 0.2 && d > 0.06;

// lum: 1 é o fundo branco; gx/gy: Sobel da luminância.
export function glyphFor(lum: number, gx: number, gy: number): string {
  const d = 1 - lum;
  if (isEdge(d, gx, gy)) {
    let o = (Math.atan2(gy / CH, gx / CW) * 180) / Math.PI + 90;
    o = ((o % 180) + 180) % 180;
    return o < 22.5 || o >= 157.5 ? "-" : o < 67.5 ? "\\" : o < 112.5 ? "|" : "/";
  }
  if (d < 0.035) return " ";
  return RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(d * (RAMP.length - 1))))];
}

// next/font pode gerar nomes com hash, então a família vem da variável CSS.
export function fontFamily(variable: string, fallback: string) {
  const family = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return family ? `${family}, ${fallback}` : fallback;
}

export const sans = () => fontFamily("--font-archivo", "system-ui, sans-serif");
const mono = () => fontFamily("--font-jetbrains-mono", "ui-monospace, monospace");

export function fit(c: HTMLCanvasElement) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = c.clientWidth;
  const h = c.clientHeight;
  if (!w || !h) return null;
  const W = Math.round(w * dpr);
  const H = Math.round(h * dpr);
  if (c.width !== W || c.height !== H) {
    c.width = W;
    c.height = H;
  }
  const ctx = c.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h, dpr };
}

export type Atlas = { canvas: CanvasImageSource; idx: Record<string, number>; dpr: number };
const atlases = new Map<string, Atlas & { canvas: HTMLCanvasElement }>();

export function atlas(cw: number, ch: number, px: number, dpr: number): Atlas & { canvas: HTMLCanvasElement } {
  const key = `${cw}x${ch}@${px}@${dpr}`;
  const cached = atlases.get(key);
  if (cached) return cached;
  const levels = 14;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(CHARS.length * cw * dpr);
  canvas.height = Math.ceil(levels * ch * dpr);
  const g = canvas.getContext("2d")!;
  g.scale(dpr, dpr);
  g.font = `600 ${px}px ${mono()}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const idx: Record<string, number> = {};
  for (let i = 0; i < CHARS.length; i++) idx[CHARS[i]] = i;
  for (let l = 0; l < levels; l++) {
    g.fillStyle =
      l === 13 ? "rgba(245, 251, 255, 0.26)"
      : l === 12 ? "rgba(245, 251, 255, 0.95)"
      : l === 11 ? "rgba(5, 38, 61, 0.92)"
      : `rgba(0, 92, 162, ${(0.26 + 0.74 * (l / 10)).toFixed(3)})`;
    for (let i = 0; i < CHARS.length; i++) g.fillText(CHARS[i], i * cw + cw / 2, l * ch + ch / 2 + 0.5);
  }
  const at = { canvas, idx, dpr };
  atlases.set(key, at);
  return at;
}

const S = 2; // superamostragem

let fonts: Promise<void> | undefined;

// Uma vez por página. fonts.ready não basta: nenhum texto do DOM pede a mono, então ela é carregada aqui.
const loadFonts = () =>
  (fonts ??= Promise.all([`600 ${PX}px ${mono()}`, `600 14px ${sans()}`, `700 14px ${sans()}`].map((font) => document.fonts.load(font)))
    .then(() => document.fonts.ready)
    .then(() => atlases.clear()));

// Segundos a somar no quadro; o teto evita salto depois de uma aba travada, e prev 0 é retomada.
export const elapsed = (prev: number, now: number) => (prev ? Math.min(100, now - prev) / 1000 : 0);

function blit(
  ctx: Context2D,
  g: Context2D,
  cols: number,
  rows: number,
  at: Atlas,
  opt: ReturnType<NonNullable<Piece["options"]>> = {},
) {
  const sw = cols * S;
  const img = g.getImageData(0, 0, cols * S, rows * S).data;
  const L = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let sum = 0;
      for (let j = 0; j < S; j++) {
        for (let i = 0; i < S; i++) {
          const k = ((y * S + j) * sw + (x * S + i)) * 4;
          const a = img[k + 3] / 255;
          sum += 1 - a * (1 - img[k] / 255);
        }
      }
      L[y * cols + x] = sum / (S * S);
    }
  }
  const P = (x: number, y: number) => (x < 0 || y < 0 || x >= cols || y >= rows ? 1 : L[y * cols + x]);
  const sx = CW * at.dpr;
  const sy = CH * at.dpr;
  const { seed = 0, reveal = 1, gain = 1, solid } = opt;
  const put = (ch: string, lvl: number, x: number, y: number) =>
    ctx.drawImage(at.canvas, at.idx[ch] * sx, lvl * sy, sx, sy, x * CW, y * CH, CW, CH);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let d = Math.min(1, (1 - L[y * cols + x]) * gain);
      if (reveal < 1 && hash(x, y, 9) > reveal) continue;
      if (solid && d > solid) {
        ctx.fillStyle = `rgba(0, 84, 150, ${(0.78 + (0.22 * (d - solid)) / (1 - solid)).toFixed(3)})`;
        ctx.fillRect(x * CW, y * CH, CW, CH);
        let r = (1 - d) * 3.2;
        if (seed && hash(x, y, seed) < 0.04) r += 0.35;
        if (r > 0.12) put(RAMP[Math.max(1, Math.min(6, Math.round(r * 6)))], 12, x, y);
        continue;
      }
      const gx = P(x + 1, y - 1) + 2 * P(x + 1, y) + P(x + 1, y + 1) - (P(x - 1, y - 1) + 2 * P(x - 1, y) + P(x - 1, y + 1));
      const gy = P(x - 1, y + 1) + 2 * P(x, y + 1) + P(x + 1, y + 1) - (P(x - 1, y - 1) + 2 * P(x, y - 1) + P(x + 1, y - 1));
      if (isEdge(d, gx, gy)) {
        put(glyphFor(1 - d, gx, gy), 11, x, y);
        continue;
      }
      if (d < 0.035) continue;
      if (seed && hash(x, y, seed) < 0.05) d = Math.min(1, d + 0.08);
      put(glyphFor(1 - d, 0, 0), Math.round(Math.min(1, d * 1.05) * 10), x, y);
    }
  }
}

// Um quadro: imagem de luminância em `off` e os caracteres em `ctx`, já na escala do dpr.
export function paint(
  ctx: Context2D,
  off: HTMLCanvasElement | OffscreenCanvas,
  g: Context2D,
  piece: Piece,
  glyphs: Atlas,
  { w, h }: { w: number; h: number },
  frame: Frame,
) {
  const cols = Math.floor(w / CW);
  const rows = Math.floor(h / CH);
  if (off.width !== cols * S || off.height !== rows * S) {
    off.width = cols * S;
    off.height = rows * S;
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, off.width, off.height);
  g.setTransform(S / CW, 0, 0, S / CH, 0, 0);
  piece.draw(g as CanvasRenderingContext2D, w, h, frame);
  ctx.clearRect(0, 0, w, h);
  blit(ctx, g, cols, rows, glyphs, piece.options?.(frame));
}

type Handle = { setProgress(p: number): void; destroy(): void };
const handles = new WeakMap<HTMLCanvasElement, Handle>();

export const handleOf = (canvas: HTMLCanvasElement) => handles.get(canvas);

// spawn vem de quem chama: aqui dentro, o worker importaria a si mesmo e o build não termina.
export function mount(canvas: HTMLCanvasElement, piece: Piece, spawn?: () => Worker): Handle {
  const off = document.createElement("canvas");
  const g = off.getContext("2d", { willReadFrequently: true })!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let progress = piece.progress ?? 0;
  let t = 0; // parado quando pausado
  let prev = 0;
  let raf = 0;
  let last = -Infinity;
  let inView = false;
  let alive = true;

  // Com worker, o quadro volta como bitmap e só o overlay (rótulos em Archivo) é desenhado aqui.
  let worker: Worker | undefined;
  let ready = false; // worker no ar e fontes carregadas
  let sent: Atlas | undefined;
  let busy = false;
  let stale = false;

  const render = () => {
    // Na thread principal o canvas é dimensionado mesmo fora da tela.
    const local = worker ? null : fit(canvas);
    if (!inView) return; // fora da tela não se vê; o observador redesenha quando entra
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w < CW || h < CH) return;
    const frame = { t, progress };
    if (worker) {
      if (!ready) return;
      if (busy) {
        stale = true;
        return;
      }
      busy = true;
      const size = { w, h, dpr: Math.min(2, window.devicePixelRatio || 1) };
      const at = atlas(CW, CH, PX, size.dpr);
      const to = worker;
      const request = () => to.postMessage({ type: "frame", size, frame } satisfies Request);
      if (at === sent) return request();
      createImageBitmap(at.canvas).then((image) => {
        to.postMessage({ type: "atlas", atlas: { ...at, canvas: image } } satisfies Request, [image]);
        sent = at;
        request();
      }, abandon);
      return;
    }
    if (!local) return;
    paint(local.ctx, off, g, piece, atlas(CW, CH, PX, local.dpr), local, frame);
    piece.overlay?.(local.ctx, w, h, frame);
  };

  const abandon = () => {
    worker?.terminate();
    worker = undefined;
    render();
  };

  if (spawn && typeof Worker === "function" && typeof OffscreenCanvas === "function") {
    try {
      worker = spawn();
      worker.onerror = abandon;
      worker.onmessage = ({ data }) => {
        if (data === "ready") {
          loadFonts()
            .catch(() => {})
            .then(() => {
              ready = true;
              render();
            });
          return;
        }
        const { bitmap, size, frame } = data;
        // O canvas só muda de tamanho quando o quadro novo chega, para não piscar em branco.
        const f = fit(canvas);
        if (f) {
          f.ctx.clearRect(0, 0, f.w, f.h);
          f.ctx.drawImage(bitmap, 0, 0, bitmap.width / size.dpr, bitmap.height / size.dpr);
          piece.overlay?.(f.ctx, size.w, size.h, frame);
        }
        bitmap.close();
        busy = false;
        // Rodando, o próximo tique já redesenha; parado, o pedido que esperava sai agora.
        const again = stale && !raf;
        stale = false;
        if (again) render();
      };
    } catch {}
  }

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    t += elapsed(prev, now);
    prev = now;
    if (now - last < 1000 / piece.fps) return;
    last = now;
    render();
  };

  const sync = () => {
    const run = inView && !document.hidden && !reduce.matches && document.documentElement.dataset.motion !== "paused";
    if (run) {
      if (!raf) raf = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      prev = 0;
      render();
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      sync();
    },
    { rootMargin: "100px 0px" },
  );
  const ro = new ResizeObserver(render);
  io.observe(canvas);
  ro.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("motionchange", sync);
  reduce.addEventListener("change", sync);

  loadFonts()
    .then(() => {
      if (alive) render();
    })
    .catch(() => {});

  const handle: Handle = {
    setProgress(p) {
      if (p === progress) return;
      progress = p;
      if (!raf) render();
    },
    destroy() {
      alive = false;
      worker?.terminate();
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("motionchange", sync);
      reduce.removeEventListener("change", sync);
      handles.delete(canvas);
    },
  };
  handles.set(canvas, handle);
  return handle;
}

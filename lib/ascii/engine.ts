// Cada quadro: cena 3D (solid.ts), amostras de tinta e o caractere cuja forma mais se parece com cada célula.
import { raster, type Mesh, type View } from "./solid.ts";
import type { Request } from "./worker";

// pointer: posição no canvas e força (0..1) do cursor sobre os caracteres.
// draw: fração já desenhada na entrada da capa (0..1).
// tap: cliques no canvas (n), o instante do último (at, no relógio de t) e o giro que cliques e arrasto somaram, em radianos: spin para os lados, tilt para cima e para baixo.
export type Frame = { t: number; progress: number; draw?: number; pointer?: { x: number; y: number; k: number }; tap?: { n: number; at: number; spin: number; tilt: number } };

export type Piece = {
  fps: number;
  progress?: number; // valor inicial de Frame.progress
  // A peça se arrasta: "free" continua girando e perde força; "spring" volta ao lugar balançando. Sem isso, não reage.
  drag?: "free" | "spring";
  scene(w: number, h: number, f: Frame): { mesh: Mesh; view: View; reveal?: number };
  overlay?(ctx: CanvasRenderingContext2D, w: number, h: number, f: Frame): void; // rótulos e anel
};

export type Context2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export const CW = 5;
export const CH = 9;
const PX = 8;
const WEIGHT = 600;
export const CHARS = " .`',:;-_~\"^!=+<>/\\|()icvxoX*%&#$80@";
const RAMP = " .:;+*oxX#%&@"; // só estes nas áreas lisas
const LEVELS = 32; // tons de cor
// Amostras por célula: 2 colunas e 3 linhas.
const SX = 2;
const SY = 3;

export function hash(x: number, y: number, s: number) {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

export function smoothstep(a: number, b: number, x: number) {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
}

// shapes: 6 coberturas (0..1) por caractere, uma por região da célula. A densidade pesa mais que a forma: tons lisos
// seguem uma rampa contínua e, na silhueta, vence o caractere que acompanha o contorno.
export function nearest(shapes: ArrayLike<number>, target: ArrayLike<number>) {
  let best = 0;
  let least = Infinity;
  for (let i = 0; i < shapes.length; i += 6) {
    let form = 0;
    let mean = 0;
    for (let k = 0; k < 6; k++) {
      const d = shapes[i + k] - target[k];
      form += d * d;
      mean += d / 6;
    }
    const cost = form + 24 * mean * mean;
    if (cost < least) {
      least = cost;
      best = i / 6;
    }
  }
  return best;
}

// Comparar todos os caracteres a cada célula custaria caro: tons lisos têm 64 passos e as silhuetas, 10 por região.
const tables = new WeakMap<Float32Array, { flat: Uint8Array; form: Uint8Array }>();

function pick(shapes: Float32Array, cell: Float32Array) {
  let table = tables.get(shapes);
  if (!table) {
    const mean = (i: number) => shapes.subarray(i * 6, i * 6 + 6).reduce((a, b) => a + b) / 6;
    const ramp = [...RAMP].map((c) => CHARS.indexOf(c)).map((i) => [i, mean(i)]);
    const flat = Uint8Array.from({ length: 64 }, (_, i) => ramp.reduce((a, b) => (Math.abs(b[1] - i / 63) < Math.abs(a[1] - i / 63) ? b : a))[0]);
    tables.set(shapes, (table = { flat, form: new Uint8Array(1e6).fill(255) }));
  }
  let low = 1, high = 0, sum = 0, key = 0;
  for (let k = 0; k < 6; k++) {
    const v = Math.min(1, cell[k]);
    low = Math.min(low, v);
    high = Math.max(high, v);
    sum += v;
    key = key * 10 + Math.round(v * 9);
  }
  if (high - low < 0.15) return table.flat[Math.round((sum / 6) * 63)];
  if (table.form[key] === 255) table.form[key] = nearest(shapes, cell.map((v) => Math.round(v * 9) / 9));
  return table.form[key];
}

// next/font pode gerar nomes com hash, então a família vem da variável CSS.
export function fontFamily(variable: string, fallback: string) {
  const family = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return family ? `${family}, ${fallback}` : fallback;
}

export const sans = () => fontFamily("--font-archivo", "system-ui, sans-serif");
export const mono = () => fontFamily("--font-jetbrains-mono", "ui-monospace, monospace");

export function fit(c: HTMLCanvasElement) {
  const w = c.clientWidth;
  const dpr = density(w);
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

// mask: opacidade de cada caractere em tw x th pixels do dispositivo.
export type Glyphs = { mask: Uint8Array; shapes: Float32Array; tw: number; th: number; dpr: number };
const cache = new Map<number, Glyphs>();

export function glyphs(dpr: number): Glyphs {
  const cached = cache.get(dpr);
  if (cached) return cached;
  const tw = Math.ceil(CW * dpr);
  const th = Math.ceil(CH * dpr);
  const canvas = document.createElement("canvas");
  canvas.width = tw;
  canvas.height = th * CHARS.length;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.font = `${WEIGHT} ${PX * dpr}px ${mono()}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let i = 0; i < CHARS.length; i++) g.fillText(CHARS[i], tw / 2, i * th + th / 2 + dpr / 2);
  const mask = Uint8Array.from({ length: tw * th * CHARS.length }, () => 0);
  const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
  const shapes = new Float32Array(CHARS.length * 6);
  for (let i = 0; i < mask.length; i++) {
    mask[i] = data[i * 4 + 3];
    const y = Math.floor(i / tw) % th;
    shapes[Math.floor(i / (tw * th)) * 6 + Math.floor((y / th) * SY) * SX + ((i % tw) + 0.5 < tw / 2 ? 0 : 1)] += mask[i];
  }
  // O caractere mais denso vale tinta cheia.
  let full = 0;
  for (let i = 0; i < shapes.length; i += 6) full = Math.max(full, shapes.subarray(i, i + 6).reduce((a, b) => a + b) / 6);
  for (let i = 0; i < shapes.length; i++) shapes[i] = Math.min(1, shapes[i] / full);
  const made = { mask, shapes, tw, th, dpr };
  cache.set(dpr, made);
  return made;
}

// Do azul claro ao azul e, nas sombras, à tinta. [opacidade, cor em BGR]
const TONES = Array.from({ length: LEVELS }, (_, i) => {
  const k = i / (LEVELS - 1);
  const m = Math.max(0, (k - 0.5) / 0.5);
  return [Math.min(1, 0.45 + 1.1 * k), (Math.round(180 - 119 * m) << 16) | (Math.round(105 - 67 * m) << 8) | Math.round(5 * m)];
});

let fonts: Promise<void> | undefined;

// Uma vez por página. fonts.ready não basta: nenhum texto do DOM pede a mono, então ela é carregada aqui.
const loadFonts = () =>
  (fonts ??= Promise.all([`${WEIGHT} ${PX}px ${mono()}`, `600 14px ${sans()}`].map((font) => document.fonts.load(font)))
    .then(() => document.fonts.ready)
    .then(() => cache.clear()));

// Segundos a somar no quadro; o teto evita salto depois de uma aba travada, e prev 0 é retomada.
export const elapsed = (prev: number, now: number) => (prev ? Math.min(100, now - prev) / 1000 : 0);

// Canvas estreito usa células menores, com o bitmap sempre a 2x, para a forma não perder resolução.
const zoom = (w: number) => Math.max(5, Math.min(10, Math.round(w / 70))) / 10;
const density = (w: number) => (w < 500 ? 2 : Math.min(2, window.devicePixelRatio || 1));

const REACH = 110; // raio do cursor, em pixels; menor em canvas estreito
const PUSH = 13;

// Um quadro em ctx, já na escala do dpr.
export function paint(ctx: Context2D, piece: Piece, at: Glyphs, size: { w: number; h: number }, frame: Frame) {
  const z0 = zoom(size.w);
  const w = size.w / z0;
  const h = size.h / z0;
  const cols = Math.floor(w / CW);
  const rows = Math.floor(h / CH);
  const W = cols * SX;
  const scene = piece.scene(w, h, frame);
  const { mesh, view } = scene;
  const reveal = (scene.reveal ?? 1) * (frame.draw ?? 1);
  const { ink, depth } = raster(mesh, view, W, rows * SY, SX / CW, SY / CH);
  const { mask, tw, th, dpr } = at;
  const image = ctx.createImageData(Math.round(w * dpr), Math.round(h * dpr));
  const out = new Uint32Array(image.data.buffer);
  const { pointer } = frame;
  const reach = Math.min(REACH, size.w / 4) / z0;
  const push = (PUSH * reach) / REACH;
  const cell = new Float32Array(6);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let sum = 0;
      for (let k = 0; k < 6; k++) {
        const i = (y * SY + (k >> 1)) * W + x * SX + (k & 1);
        const z = depth[i];
        cell[k] = 0;
        if (!z) continue; // papel
        // Silhueta: a amostra que encosta em algo bem mais distante, ou no papel, leva um traço.
        const edge = Math.min(depth[i - 1] ?? 0, depth[i + 1] ?? 0, depth[i - W] ?? 0, depth[i + W] ?? 0) < z * 0.965;
        sum += cell[k] = edge ? Math.max(ink[i], 0.5) : ink[i];
      }
      if (sum < 0.05 || (reveal < 1 && hash(x, y, 9) > reveal)) continue;
      let px = x * CW;
      let py = y * CH;
      if (pointer && pointer.k > 0) {
        const dx = px + CW / 2 - pointer.x / z0;
        const dy = py + CH / 2 - pointer.y / z0;
        const r = Math.hypot(dx, dy);
        if (r < reach) {
          const f = (1 - r / reach) ** 2 * pointer.k;
          px += (dx / (r || 1)) * f * push;
          py += (dy / (r || 1)) * f * push;
          for (let k = 0; k < 6; k++) cell[k] *= 1 - 0.6 * f;
          sum *= 1 - 0.6 * f;
        }
      }
      const glyph = pick(at.shapes, cell);
      if (!glyph) continue;
      const tone = TONES[Math.round(Math.min(1, sum / 6) * (LEVELS - 1))];
      const alpha = tone[0];
      const color = tone[1];
      const left = Math.round(px * dpr);
      const top = Math.round(py * dpr);
      for (let j = 0; j < th; j++) {
        if (top + j < 0 || top + j >= image.height) continue;
        for (let i = 0; i < tw; i++) {
          const a = Math.round(mask[(glyph * th + j) * tw + i] * alpha);
          const o = (top + j) * image.width + left + i;
          if (a && left + i >= 0 && left + i < image.width && a > out[o] >>> 24) out[o] = (a << 24) | color;
        }
      }
    }
  }
  ctx.putImageData(image, 0, 0);
}

type Handle = { setProgress(p: number): void; destroy(): void };
const handles = new WeakMap<HTMLCanvasElement, Handle>();

export const handleOf = (canvas: HTMLCanvasElement) => handles.get(canvas);

// spawn vem de quem chama: aqui dentro, o worker importaria a si mesmo e o build não termina.
// drawIn: a peça entra desenhando-se, em vez de aparecer pronta.
export function mount(canvas: HTMLCanvasElement, piece: Piece, spawn?: () => Worker, drawIn = false): Handle {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const pointer = { x: 0, y: 0, k: 0 };
  let over: { x: number; y: number } | undefined;
  let progress = piece.progress ?? 0;
  let t = 0; // parado quando pausado
  let draw = drawIn ? 0 : 1;
  const tap = { n: 0, at: 0, spin: 0, tilt: 0 };
  const vel = { x: 0, y: 0 }; // velocidade do giro, em rad/s
  let grab: { x: number; y: number; at: number; moved: number } | undefined;
  let prev = 0;
  let raf = 0;
  let last = -Infinity;
  let inView = false;
  let alive = true;

  // Com worker, o quadro volta como bitmap e só o overlay (rótulos em Archivo) é desenhado aqui.
  let worker: Worker | undefined;
  let ready = false; // worker no ar e fontes carregadas
  let sent: Glyphs | undefined;
  let busy = false;
  let stale = false;

  const render = () => {
    // Na thread principal o canvas é dimensionado mesmo fora da tela.
    const local = worker ? null : fit(canvas);
    if (!inView) return; // fora da tela não se vê; o observador redesenha quando entra
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w < CW || h < CH) return;
    const frame = { t, progress, draw: smoothstep(0, 1, draw), pointer: { ...pointer }, tap: { ...tap } };
    if (worker) {
      if (!ready) return;
      if (busy) {
        stale = true;
        return;
      }
      busy = true;
      const size = { w, h, dpr: density(w) };
      const at = glyphs(size.dpr * zoom(w));
      if (at !== sent) worker.postMessage({ type: "glyphs", glyphs: at } satisfies Request);
      sent = at;
      worker.postMessage({ type: "frame", size, frame } satisfies Request);
      return;
    }
    if (!local) return;
    paint(local.ctx, piece, glyphs(local.dpr * zoom(w)), local, frame);
    piece.overlay?.(local.ctx, w, h, frame);
    canvas.dataset.drawn = "";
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
          canvas.dataset.drawn = "";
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
    const dt = elapsed(prev, now);
    t += dt;
    if (!grab) {
      // Solta, a peça livre gira até parar; a de mola volta ao lugar passando um pouco do ponto.
      if (piece.drag === "free") vel.x = Math.abs(vel.x) < 0.02 ? 0 : vel.x * Math.exp(-dt * 2.2);
      else vel.x += (-90 * tap.spin - 9 * vel.x) * dt;
      vel.y += (-90 * tap.tilt - 9 * vel.y) * dt;
      tap.spin += vel.x * dt;
      tap.tilt += vel.y * dt;
      if (piece.drag !== "free" && Math.abs(tap.spin) + Math.abs(vel.x) < 0.002) tap.spin = vel.x = 0;
      if (Math.abs(tap.tilt) + Math.abs(vel.y) < 0.002) tap.tilt = vel.y = 0;
    }
    // A entrada só conta depois do primeiro quadro pronto.
    if ("drawn" in canvas.dataset) draw = Math.min(1, draw + dt / 0.9);
    prev = now;
    const wait = pointer.k || grab || vel.x || vel.y || draw < 1 ? 1000 / 60 : 1000 / piece.fps;
    if (now - last < wait - 4) return;
    // O cursor chega e sai com atraso: a posição e a força se aproximam do alvo.
    const ease = 1 - Math.exp(-Math.min(100, now - last) / 110);
    last = now;
    if (over && !pointer.k) Object.assign(pointer, over);
    if (over) {
      pointer.x += (over.x - pointer.x) * ease;
      pointer.y += (over.y - pointer.y) * ease;
    }
    pointer.k += ((over ? 1 : 0) - pointer.k) * ease;
    if (!over && pointer.k < 0.01) pointer.k = 0;
    render();
  };

  const sync = () => {
    // flying: um projeto está abrindo ou fechando (components/project-list.tsx); o desenho espera parado, já no tamanho novo.
    const { motion, flying } = document.documentElement.dataset;
    const run = inView && !document.hidden && !reduce.matches && motion !== "paused" && flying === undefined;
    if (run) {
      if (!raf) raf = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      prev = 0;
      pointer.k = 0;
      if (flying !== undefined) return; // em voo o quadro atual fica; redesenhar agora forçaria o layout no clique
      draw = 1; // parado, o desenho aparece inteiro
      render();
    }
  };

  // offsetX e offsetY já descontam a escala que a rolagem aplica ao canvas.
  const move = (e: PointerEvent) => {
    if (fine.matches && e.pointerType !== "touch") over = { x: e.offsetX, y: e.offsetY };
    if (!grab) return;
    const dx = (e.clientX - grab.x) * 0.01, dy = (e.clientY - grab.y) * 0.006;
    const dt = Math.max(0.008, (e.timeStamp - grab.at) / 1000);
    const limit = piece.drag === "free" ? Infinity : 1.4;
    tap.spin = Math.min(limit, Math.max(-limit, tap.spin + dx));
    tap.tilt = Math.min(0.6, Math.max(-0.6, tap.tilt + dy));
    vel.x = Math.min(12, Math.max(-12, dx / dt));
    vel.y = Math.min(12, Math.max(-12, dy / dt));
    grab = { x: e.clientX, y: e.clientY, at: e.timeStamp, moved: grab.moved + Math.abs(dx) + Math.abs(dy) };
  };
  const leave = () => {
    over = undefined;
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    grab = { x: e.clientX, y: e.clientY, at: e.timeStamp, moved: 0 };
    vel.x = vel.y = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const up = (e: PointerEvent) => {
    if (!grab) return;
    // Sem arrasto é um clique: dá um empurrão. Só com mouse: no toque, um dedo que encosta para rolar não deve girar nem abrir o desenho.
    if (grab.moved < 0.05 && e.pointerType !== "touch") {
      tap.n++;
      tap.at = t;
      vel.x += piece.drag === "free" ? 5 : 7;
      if (!raf) render(); // parado, o clique ainda troca o que depende da contagem
    }
    grab = undefined;
  };
  const drop = () => {
    grab = undefined;
  };

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      sync();
    },
    { rootMargin: "100px 0px" },
  );
  // Com um projeto em voo, o desenho no tamanho novo espera alguns quadros: o da troca de layout já está cheio.
  let resized = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(resized);
    if (document.documentElement.dataset.flying === undefined) render();
    else resized = window.setTimeout(render, 150);
  });
  io.observe(canvas);
  ro.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("motionchange", sync);
  reduce.addEventListener("change", sync);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", leave);
  if (piece.drag) {
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", drop);
    canvas.style.cursor = "grab";
    canvas.style.touchAction = "pan-y"; // no toque, arrastar para os lados gira; para cima e para baixo, a página rola
  }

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
      clearTimeout(resized);
      worker?.terminate();
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("motionchange", sync);
      reduce.removeEventListener("change", sync);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", drop);
      delete canvas.dataset.drawn;
      handles.delete(canvas);
    },
  };
  handles.set(canvas, handle);
  return handle;
}

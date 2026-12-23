// A luz do topo, viva: poças dos azuis da marca que derivam devagar, misturadas como pigmento (spectral.js), com grão parado.
// Dois passos: a mistura espectral é cara por pixel, então roda numa textura pequena; o segundo passo a amplia e põe o grão.
import { LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer, WebGLRenderTarget } from "three";

import { spectral } from "./spectral.glsl";

const MAX_DPR = 1.5;
const FRAME = 1000 / 30;
const FIELD_SCALE = 1 / 8;

const vertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

// Cores da marca em sRGB: #0e96f9, #0069b4 e #ddf0fd. A força máxima (0,22) é a da poça em CSS.
const field = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uPointer;
uniform float uPull;
${spectral}
const vec3 SKY = vec3(0.0549, 0.5882, 0.9765);
const vec3 DEEP = vec3(0.0, 0.4118, 0.7059);
const vec3 MIST = vec3(0.8667, 0.9412, 0.9922);

float pool(vec2 p, vec2 center, vec2 radius) {
  float k = clamp(1.0 - length((p - center) / radius), 0.0, 1.0);
  return k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
}

// O cursor puxa a poça mais próxima, sem virar holofote: a poça se inclina na direção dele.
vec2 pulled(vec2 center) {
  vec2 d = uPointer - center;
  return center + d * 0.36 * uPull * exp(-dot(d, d) * 2.2);
}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float t = uTime;
  // Períodos de 21 a 34 s: em cinco segundos dá para ver que a luz está viva, sem ela dançar.
  vec2 a = pulled(vec2(0.08 * sin(t * 0.21), 0.07 * cos(t * 0.185)));
  vec2 b = pulled(vec2(-0.12 + 0.2 * sin(t * 0.3 + 1.0), 0.14 + 0.2 * cos(t * 0.24))); // não chega à coluna do texto
  vec2 c = pulled(vec2(0.2 + 0.24 * cos(t * 0.26 + 2.0), -0.16 + 0.22 * sin(t * 0.22 + 4.0)));
  float fa = pool(p, a, vec2(0.88));
  float fb = pool(p, b, vec2(0.46, 0.54));
  float fc = pool(p, c, vec2(0.5, 0.52));
  vec3 color = spectral_mix(SKY, 1.0, 0.02 + fa, DEEP, 1.0, 2.4 * fb, MIST, 1.0, 1.4 * fc);
  float alpha = 0.2 * fa + 0.11 * fb - 0.06 * fc * fa;
  // As poças andam; a janela garante que nada chega à borda da caixa.
  alpha *= 1.0 - smoothstep(0.78, 1.0, length(p));
  gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
}`;

// O grão é função só do pixel: não pisca. Pontos de tinta, mais densos onde há luz, como no grão em CSS.
const paper = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uField;
uniform float uGrain;
const vec3 INK = vec3(0.0196, 0.149, 0.2392);

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  vec4 light = texture2D(uField, vUv);
  float noise = hash(floor(gl_FragCoord.xy / uGrain));
  float speck = noise * noise * 0.19 * clamp(light.a / 0.22, 0.0, 1.0);
  // Metade de um nível de 8 bits de ruído desfaz as faixas do degradê.
  float alpha = light.a + (hash(gl_FragCoord.xy + 17.0) - 0.5) / 255.0;
  alpha = clamp(alpha, 0.0, 1.0) * step(0.001, light.a);
  gl_FragColor = vec4(INK * speck + light.rgb * alpha * (1.0 - speck), speck + alpha * (1.0 - speck));
}`;

export function mountLight(canvas: HTMLCanvasElement) {
  // Sem GPU de verdade (WebGL por software) fica a versão em CSS.
  const renderer = new WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  // Alguns navegadores entregam o WebGL por software mesmo assim; o nome do renderizador denuncia.
  const gl = renderer.getContext();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  if (info && /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))) {
    renderer.dispose();
    throw new Error("WebGL por software");
  }
  renderer.setClearColor(0x000000, 0);
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new PlaneGeometry(2, 2);
  const target = new WebGLRenderTarget(1, 1, { minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false });
  const fieldMaterial = new ShaderMaterial({ vertexShader: vertex, fragmentShader: field, uniforms: { uTime: { value: 0 }, uPointer: { value: new Vector2() }, uPull: { value: 0 } } });
  const paperMaterial = new ShaderMaterial({ vertexShader: vertex, fragmentShader: paper, uniforms: { uField: { value: target.texture }, uGrain: { value: 1 } } });
  const fieldScene = new Scene().add(new Mesh(quad, fieldMaterial));
  const paperScene = new Scene().add(new Mesh(quad, paperMaterial));

  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let over: { x: number; y: number } | undefined;
  let raf = 0;
  let last = -Infinity;
  let time = 0;
  let inView = false;
  let width = 0;
  let height = 0;

  const draw = (now: number) => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    if (w !== width || h !== height) {
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      renderer.setPixelRatio(dpr);
      renderer.setSize((width = w), (height = h), false);
      target.setSize(Math.max(64, Math.round(w * FIELD_SCALE)), Math.max(64, Math.round(h * FIELD_SCALE)));
      paperMaterial.uniforms.uGrain.value = dpr;
    }
    const dt = Math.min(100, now - last);
    if (Number.isFinite(dt)) time += dt / 1000;
    last = now;
    // O cursor chega com muito atraso: a poça se inclina, não persegue.
    const pointer = fieldMaterial.uniforms.uPointer.value as Vector2;
    const ease = 1 - Math.exp(-(Number.isFinite(dt) ? dt : FRAME) / 550);
    if (over) {
      const r = canvas.getBoundingClientRect();
      pointer.x += (((over.x - r.left) / r.width) * 2 - 1 - pointer.x) * ease;
      pointer.y += (1 - ((over.y - r.top) / r.height) * 2 - pointer.y) * ease;
    }
    fieldMaterial.uniforms.uPull.value += ((over ? 1 : 0) - fieldMaterial.uniforms.uPull.value) * ease;
    fieldMaterial.uniforms.uTime.value = time;
    renderer.setRenderTarget(target);
    renderer.render(fieldScene, camera);
    renderer.setRenderTarget(null);
    renderer.render(paperScene, camera);
    canvas.dataset.live = "";
  };

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (now - last >= FRAME - 4) draw(now);
  };

  // Fora da tela, com a aba escondida ou com as animações pausadas, nada é desenhado; o último quadro fica.
  // Os shaders compilam fora da thread principal quando o navegador deixa; até lá nada é desenhado.
  let ready = false;
  const sync = () => {
    const run = ready && inView && !document.hidden && document.documentElement.dataset.motion !== "paused";
    if (run && !raf) raf = requestAnimationFrame(loop);
    if (!run) {
      cancelAnimationFrame(raf);
      raf = 0;
      last = -Infinity;
    }
  };
  const io = new IntersectionObserver((entries) => {
    inView = entries[entries.length - 1].isIntersecting;
    sync();
  });
  const move = (event: PointerEvent) => {
    over = fine.matches && event.pointerType !== "touch" ? { x: event.clientX, y: event.clientY } : undefined;
  };
  const leave = () => {
    over = undefined;
  };
  // Contexto perdido: volta a versão em CSS.
  const lost = () => delete canvas.dataset.live;
  io.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("motionchange", sync);
  addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  canvas.addEventListener("webglcontextlost", lost);
  void Promise.all([renderer.compileAsync(fieldScene, camera), renderer.compileAsync(paperScene, camera)]).then(() => {
    ready = true;
    sync();
  });

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    document.removeEventListener("visibilitychange", sync);
    document.removeEventListener("motionchange", sync);
    removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("webglcontextlost", lost);
    delete canvas.dataset.live;
    quad.dispose();
    fieldMaterial.dispose();
    paperMaterial.dispose();
    target.dispose();
    renderer.dispose();
  };
}

// 3D mínimo dos desenhos: sólidos convexos, luz pontual e z-buffer. Eixos: x à direita, y acima, z para quem olha.
export type Vec = number[];
// tone: claridade do material (0 preto, 1 papel). both: lâmina vista dos dois lados. ink: tinta fixa, sem luz.
export type Face = { p: Vec[]; n: Vec; ns?: Vec[]; tone: number; both?: boolean; ink?: number };
export type Mesh = Face[];
export type View = { cx: number; cy: number; scale: number; dist: number };

const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: Vec): Vec => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const center = (ps: Vec[]): Vec => ps.reduce(add).map((v) => v / ps.length);

const face = (p: Vec[], inside: Vec, tone: number): Face => {
  const n = unit(cross(sub(p[1], p[0]), sub(p[2], p[0])));
  return { p, n: dot(n, sub(center(p), inside)) < 0 ? n.map((v) => -v) : n, tone };
};

// Sólido entre dois polígonos convexos com o mesmo número de pontos: prisma, cilindro, tronco.
export function loft(a: Vec[], b: Vec[], tone = 1): Mesh {
  const inside = center([...a, ...b]);
  const sides = a.map((p, i) => {
    const j = (i + 1) % a.length;
    return face([p, a[j], b[j], b[i]], inside, tone);
  });
  return [face(a, inside, tone), face(b, inside, tone), ...sides];
}

export const circle = (r: number, n = 16, z = 0): Vec[] =>
  Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 2 * Math.PI) * r, Math.sin((i / n) * 2 * Math.PI) * r, z]);

// Retângulo de cantos redondos, centrado.
export const plate = (w: number, h: number, r: number, z = 0): Vec[] =>
  Array.from({ length: 16 }, (_, i) => {
    const a = ((Math.floor(i / 4) + (i % 4) / 3) * Math.PI) / 2;
    const q = Math.floor(i / 4);
    return [(q === 0 || q === 3 ? 1 : -1) * (w / 2 - r) + Math.cos(a) * r, (q < 2 ? 1 : -1) * (h / 2 - r) + Math.sin(a) * r, z];
  });

export const extrude = (p: Vec[], depth: number, tone = 1) =>
  loft(p.map(([x, y]) => [x, y, -depth / 2]), p.map(([x, y]) => [x, y, depth / 2]), tone);

export const box = (w: number, h: number, d: number, tone = 1) =>
  extrude([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, tone);

// Barra entre dois pontos; largura w no plano e d na profundidade, ou redonda com n lados.
export function bar(a: Vec, b: Vec, w: number, d = w, tone = 1, n = 4): Mesh {
  const axis = unit(sub(b, a));
  const u = unit(cross(axis, Math.abs(axis[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1]));
  const v = cross(axis, u);
  const k = n === 4 ? Math.SQRT2 / 2 : 0.5;
  const ring = (at: Vec) =>
    Array.from({ length: n }, (_, i) => {
      const t = ((i + 0.5) / n) * 2 * Math.PI;
      const x = Math.cos(t) * w * k, y = Math.sin(t) * d * k;
      return at.map((c, j) => c + u[j] * x + v[j] * y);
    });
  return loft(ring(a), ring(b), tone);
}

export function icosphere(): { v: Vec[]; f: number[][] } {
  const q = (1 + Math.sqrt(5)) / 2;
  const v = [[-1, q, 0], [1, q, 0], [-1, -q, 0], [1, -q, 0], [0, -1, q], [0, 1, q], [0, -1, -q], [0, 1, -q], [q, 0, -1], [q, 0, 1], [-q, 0, -1], [-q, 0, 1]].map(unit);
  const base = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const cache: Record<string, number> = {};
  const mid = (a: number, b: number) => (cache[a < b ? `${a}_${b}` : `${b}_${a}`] ??= v.push(unit(add(v[a], v[b]))) - 1);
  const f = base.flatMap(([a, b, c]) => {
    const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
    return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]];
  });
  return { v, f };
}

export const ball = (r: number, tone = 1): Mesh => {
  const { v, f } = icosphere();
  return f.map((i) => ({ ...face(i.map((k) => v[k].map((c) => c * r)), [0, 0, 0], tone), ns: i.map((k) => v[k]) }));
};

// Gira em x, depois em y, e desloca.
export function turn(ax: number, ay: number, az = 0) {
  const ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(ax), sb = Math.sin(ax), cc = Math.cos(az), sc = Math.sin(az);
  return ([x0, y0, z]: Vec): Vec => {
    const x = x0 * cc - y0 * sc, y = x0 * sc + y0 * cc;
    const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
    return [x1, y * cb - z1 * sb, y * sb + z1 * cb];
  };
}

export const put = (mesh: Mesh, at: Vec, rot?: (p: Vec) => Vec): Mesh =>
  mesh.map((f) => ({ ...f, p: f.p.map((p) => add(rot ? rot(p) : p, at)), n: rot ? rot(f.n) : f.n, ns: rot ? f.ns?.map(rot) : f.ns }));

export const project = ({ cx, cy, scale, dist }: View, p: Vec): Vec => {
  const k = (scale * dist) / (dist - p[2]);
  return [cx + p[0] * k, cy - p[1] * k, 1 / (dist - p[2])];
};

const LIGHT = [-3.4, 4.4, 6];

// Tinta de um ponto: a luz é pontual e próxima, então uma face plana também ganha gradação.
function inkAt(p: Vec, n: Vec, { tone, ink, both }: Face) {
  if (ink !== undefined) return ink;
  const lit = dot(n, unit(sub(LIGHT, p)));
  const light = 0.2 + 0.12 * (0.5 + 0.5 * n[1]) + 0.76 * Math.max(0, both ? Math.abs(lit) : lit);
  return Math.min(1, Math.max(0.13, 1 - light * tone));
}

export type Raster = { ink: Float32Array; depth: Float32Array };

// Preenche w x h amostras; (sx, sy) é o número de amostras por pixel. depth 0 é o papel.
export function raster(mesh: Mesh, view: View, w: number, h: number, sx: number, sy: number): Raster {
  const ink = new Float32Array(w * h);
  const depth = new Float32Array(w * h);
  for (const f of mesh) {
    if (!f.both && dot(f.n, sub([0, 0, view.dist], f.p[0])) <= 0) continue;
    const s = f.p.map((p, i) => {
      const [x, y, z] = project(view, p);
      return [x * sx, y * sy, z, inkAt(p, f.ns ? unit(add(f.n.map((v) => v * 2), f.ns[i])) : f.n, f)];
    });
    for (let k = 1; k < s.length - 1; k++) {
      const [a, b, c] = [s[0], s[k], s[k + 1]];
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 1e-6) continue;
      const y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5));
      const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5));
      // Coordenadas baricêntricas (u, v), somadas passo a passo ao longo da linha.
      const du = (c[1] - a[1]) / area, dv = (a[1] - b[1]) / area;
      const az = a[2], bz = b[2] - az, cz = c[2] - az, ai = a[3], bi = b[3] - ai, ci = c[3] - ai;
      for (let y = y0; y <= y1; y++) {
        const px = x0 + 0.5 - a[0], py = y + 0.5 - a[1];
        let u = px * du - (py * (c[0] - a[0])) / area;
        let v = (py * (b[0] - a[0])) / area + px * dv;
        for (let i = y * w + x0; i <= y * w + x1; i++, u += du, v += dv) {
          if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
          const z = az + u * bz + v * cz;
          if (z <= depth[i]) continue;
          depth[i] = z;
          ink[i] = ai + u * bi + v * ci;
        }
      }
    }
  }
  return { ink, depth };
}

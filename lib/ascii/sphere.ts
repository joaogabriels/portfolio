import { CH, CW, atlas, gray, sans, smoothstep, type Frame, type Piece } from "./engine";

type Vec = number[];

const nz = (p: Vec): Vec => {
  const l = Math.hypot(p[0], p[1], p[2]);
  return [p[0] / l, p[1] / l, p[2] / l];
};

function buildMesh() {
  const q = (1 + Math.sqrt(5)) / 2;
  const v = [[-1, q, 0], [1, q, 0], [-1, -q, 0], [1, -q, 0], [0, -1, q], [0, 1, q], [0, -1, -q], [0, 1, -q], [q, 0, -1], [q, 0, 1], [-q, 0, -1], [-q, 0, 1]].map(nz);
  const base = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const nodes = [5, 0, 8, 4, 10, 6].map((i) => v[i].slice());
  const cache: Record<string, number> = {};
  const mid = (a: number, b: number) => {
    const k = a < b ? `${a}_${b}` : `${b}_${a}`;
    if (cache[k] != null) return cache[k];
    v.push(nz([(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2, (v[a][2] + v[b][2]) / 2]));
    cache[k] = v.length - 1;
    return cache[k];
  };
  const faces: number[][] = [];
  for (const f of base) {
    const ab = mid(f[0], f[1]), bc = mid(f[1], f[2]), ca = mid(f[2], f[0]);
    faces.push([f[0], ab, ca], [f[1], bc, ab], [f[2], ca, bc], [ab, bc, ca]);
  }
  let seed = 11;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const vj = v.map((p) => {
    const r = 0.955 + rnd() * 0.09;
    return [p[0] * r, p[1] * r, p[2] * r];
  });
  const out = faces.map((f) => {
    const a = vj[f[0]], b = vj[f[1]], c = vj[f[2]];
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = nz([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
    const cen = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];
    if (n[0] * cen[0] + n[1] * cen[1] + n[2] * cen[2] < 0) n = [-n[0], -n[1], -n[2]];
    return { i: f, n, j: (rnd() - 0.5) * 0.08 };
  });
  return { v: vj, f: out, nodes };
}

// Frame.progress é o progresso de rolagem do topo (0..1).
export const createSphere = (labels: string[]): Piece => {
  const mesh = buildMesh();

  const view = (w: number, h: number, { t, progress }: Frame) => {
    const ay = t * 0.22 + progress * 3;
    const ax = 0.3 + 0.08 * Math.sin(t * 0.5);
    const ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(ax), sb = Math.sin(ax);
    const rot = (p: Vec): Vec => {
      const x1 = p[0] * ca + p[2] * sa, z1 = -p[0] * sa + p[2] * ca;
      return [x1, p[1] * cb - z1 * sb, p[1] * sb + z1 * cb];
    };
    return { rot, cx: w / 2, cy: h / 2, R: Math.min(w * 0.36, h * 0.4), e: smoothstep(0.12, 0.85, progress) };
  };

  return {
    fps: 1000 / 33,
    options: ({ t }) => ({ seed: Math.floor(t * 10) }),

    draw(g, w, h, frame) {
      const { rot, cx, cy, R, e } = view(w, h, frame);
      const L = [-0.45, 0.6, 0.66], ll = Math.hypot(L[0], L[1], L[2]);
      const P = mesh.v.map(rot);
      const faces = [];
      for (const fc of mesh.f) {
        const n = rot(fc.n);
        if (n[2] <= (e > 0 ? -0.35 : 0)) continue;
        const k = e * (0.9 + (fc.j + 0.04) * 14);
        const off = (p: Vec) => [p[0] + n[0] * k, p[1] + n[1] * k, p[2] + n[2] * k];
        const a = off(P[fc.i[0]]), b = off(P[fc.i[1]]), d = off(P[fc.i[2]]);
        faces.push({ a, b, d, n, z: a[2] + b[2] + d[2], j: fc.j });
      }
      faces.sort((p, q) => p.z - q.z);
      for (const fa of faces) {
        const lam = Math.max(0, (fa.n[0] * L[0] + fa.n[1] * L[1] + fa.n[2] * L[2]) / ll);
        g.fillStyle = g.strokeStyle = gray(0.1 + 0.84 * lam + fa.j + (fa.n[2] < 0 ? 0.3 : 0));
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(cx + fa.a[0] * R, cy - fa.a[1] * R);
        g.lineTo(cx + fa.b[0] * R, cy - fa.b[1] * R);
        g.lineTo(cx + fa.d[0] * R, cy - fa.d[1] * R);
        g.closePath();
        g.fill();
        g.stroke();
      }
    },

    overlay(ctx, w, h, frame) {
      const { rot, cx, cy, R, e } = view(w, h, frame);
      const { t } = frame;
      const ring: Vec[] = [], N = 160, tilt = 1.2, roll = -0.34;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2 + t * 0.15;
        const x = Math.cos(a) * 1.42, z = Math.sin(a) * 1.42;
        const y1 = -z * Math.sin(tilt), z1 = z * Math.cos(tilt);
        ring.push([x * Math.cos(roll) - y1 * Math.sin(roll), x * Math.sin(roll) + y1 * Math.cos(roll), z1]);
      }
      const at = atlas(CW, CH, 10, ctx.getTransform().a);
      const dot = (p: Vec, lvl: number) =>
        ctx.drawImage(at.canvas, at.idx["."] * CW * at.dpr, lvl * CH * at.dpr, CW * at.dpr, CH * at.dpr, cx + p[0] * R - CW / 2, cy - p[1] * R - CH / 2, CW, CH);
      if (e < 0.2) {
        // destination-over põe a metade de trás do anel atrás dos caracteres já desenhados.
        ctx.globalCompositeOperation = "destination-over";
        ring.forEach((p, i) => { if (p[2] < 0 && i % 2 === 0) dot(p, 3); });
        ctx.globalCompositeOperation = "source-over";
        ring.forEach((p, i) => { if (p[2] >= 0 && i % 2 === 0) dot(p, 9); });
      }
      const sel = Math.floor(t / 2.4) % 6;
      for (let i = 0; i < mesh.nodes.length && e < 0.05; i++) {
        const p = rot(mesh.nodes[i]);
        if (p[2] < 0.12) continue;
        const x = cx + p[0] * R * 1.03, y = cy - p[1] * R * 1.03;
        const on = i === sel;
        ctx.globalAlpha = Math.min(1, (p[2] - 0.12) / 0.3);
        const pulse = 0.5 + 0.5 * Math.sin(t * 3 + i);
        if (on) {
          ctx.beginPath(); ctx.arc(x, y, 13 + 4 * pulse, 0, 6.2832); ctx.fillStyle = "rgba(14, 150, 249, 0.18)"; ctx.fill();
          ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.2832); ctx.fillStyle = "#0e96f9"; ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.2832); ctx.fillStyle = "#0069b4"; ctx.fill();
        }
        const label = labels[i];
        if (label) {
          ctx.font = `${on ? "600 16px" : "500 14px"} ${sans()}`;
          ctx.textBaseline = "middle";
          const tw = ctx.measureText(label).width;
          const left = x - 22 - tw, right = x + 22;
          // Em tela estreita o rótulo passa para o outro lado do ponto em vez de ser cortado.
          const lx = x < cx ? (left < 8 ? right : left) : right + tw + 8 > w ? left : right;
          ctx.fillStyle = "rgba(245, 251, 255, 0.92)";
          ctx.fillRect(lx - 8, y - 13, tw + 16, 26);
          if (on) { ctx.fillStyle = "rgba(14, 150, 249, 0.30)"; ctx.fillRect(lx - 8, y - 1, tw + 16, 11); }
          ctx.fillStyle = on ? "#05263d" : "#345c79";
          ctx.fillText(label, lx, y);
        }
        ctx.globalAlpha = 1;
      }
    },
  };
};

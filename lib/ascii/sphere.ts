import { sans, smoothstep, type Frame, type Piece } from "./engine";
import { icosphere, project, turn, type Mesh, type Vec, type View } from "./solid";

// Frame.progress é o progresso de rolagem do topo (0..1).
// Brincadeiras escondidas: a esfera se arrasta e cada clique dá um giro; a cada cinco, ela se abre e fecha e os rótulos
// passam todos a piadas, ou voltam. labels traz os seis do topo e, depois deles, as piadas: de vez em quando uma toma o
// lugar do rótulo em destaque, e as do fim da lista saem menos.
export const createSphere = (labels: string[]): Piece => {
  const { v, f } = icosphere();
  const nodes = [5, 0, 8, 4, 10, 6].map((i) => v[i]);
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const faces = f.map((i) => {
    const p = i.map((k) => v[k]);
    const sum = [0, 1, 2].map((k) => p[0][k] + p[1][k] + p[2][k]);
    const l = Math.hypot(sum[0], sum[1], sum[2]);
    return { p, n: sum.map((c) => c / l), far: 0.62 + rnd() * 1.1, tone: 0.74 + rnd() * 0.26 };
  });

  const place = (w: number, h: number, { t, progress, tap }: Frame) => ({
    view: { cx: w / 2, cy: h / 2, scale: Math.min(w * 0.36, h * 0.4), dist: 9 } satisfies View,
    rot: turn(0.3 + 0.08 * Math.sin(t * 0.5) + (tap?.tilt ?? 0), t * 0.22 + progress * 3 + (tap?.spin ?? 0)),
    e: Math.max(smoothstep(0.12, 0.85, progress), tap?.n && tap.n % 5 === 0 ? 0.4 * Math.sin(Math.PI * Math.min(1, (t - tap.at) / 1.4)) : 0),
  });

  const jokes = labels.slice(nodes.length);
  const mix = (i: number) => (Math.imul(i + 1, 2654435761) >>> 0) / 4294967296;
  // O quadrado puxa o sorteio para o começo da lista.
  const joke = (i: number) => jokes[Math.floor(mix(i) ** 2 * jokes.length)];

  return {
    fps: 30,
    drag: "free",

    scene(w, h, frame) {
      const { view, rot, e } = place(w, h, frame);
      const mesh: Mesh = faces.map(({ p, n, far, tone }) => ({
        p: p.map((q) => rot(q.map((c, i) => c + n[i] * e * far))),
        n: rot(n),
        tone,
        both: e > 0,
      }));
      return { mesh, view };
    },

    overlay(ctx, w, h, frame) {
      const { view, rot, e } = place(w, h, frame);
      const { cx, cy, scale: R } = view;
      const { t } = frame;
      const ring: Vec[] = [], N = 160, tilt = 1.2, roll = -0.34;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2 + t * 0.15;
        const x = Math.cos(a) * 1.42, z = Math.sin(a) * 1.42;
        const y1 = -z * Math.sin(tilt), z1 = z * Math.cos(tilt);
        ring.push([x * Math.cos(roll) - y1 * Math.sin(roll), x * Math.sin(roll) + y1 * Math.cos(roll), z1]);
      }
      const dot = (p: Vec, alpha: number) => {
        ctx.fillStyle = `rgba(0, 105, 180, ${alpha})`;
        ctx.fillRect(cx + p[0] * R - 0.75, cy - p[1] * R - 0.75, 1.5, 1.5);
      };
      if (e < 0.2) {
        // destination-over põe a metade de trás do anel atrás dos caracteres já desenhados.
        ctx.globalCompositeOperation = "destination-over";
        ring.forEach((p, i) => { if (p[2] < 0 && i % 2 === 0) dot(p, 0.45); });
        ctx.globalCompositeOperation = "source-over";
        ring.forEach((p, i) => { if (p[2] >= 0 && i % 2 === 0) dot(p, 0.9); });
      }
      const turnOf = Math.floor(t / 2.4);
      const sel = turnOf % 6;
      const all = Math.floor((frame.tap?.n ?? 0) / 5) % 2 === 1;
      for (let i = 0; i < nodes.length && e < 0.05; i++) {
        const p = rot(nodes[i]);
        if (p[2] < 0.12) continue;
        const [x, y] = project(view, p);
        const on = i === sel;
        ctx.globalAlpha = Math.min(1, (p[2] - 0.12) / 0.3);
        ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.2832); ctx.fillStyle = "#f5fbff"; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, on ? 6 : 4, 0, 6.2832); ctx.fillStyle = on ? "#0e96f9" : "#0069b4"; ctx.fill();
        const label = (all ? joke(i * 31 + Math.floor(turnOf / 6)) : on && mix(turnOf) < 0.2 ? joke(turnOf * 7 + 3) : undefined) ?? labels[i];
        if (label) {
          ctx.font = `${on ? "600 16px" : "500 14px"} ${sans()}`;
          ctx.textBaseline = "middle";
          const tw = ctx.measureText(label).width;
          const left = x - 22 - tw, right = x + 22;
          // Em tela estreita o rótulo passa para o outro lado do ponto em vez de ser cortado.
          const lx = x < cx ? (left < 8 ? right : left) : right + tw + 8 > w ? left : right;
          ctx.fillStyle = "#f5fbff";
          ctx.beginPath(); ctx.roundRect(lx - 8, y - 13, tw + 16, 26, 4); ctx.fill();
          ctx.fillStyle = on ? "#05263d" : "#345c79";
          ctx.fillText(label, lx, y);
        }
        ctx.globalAlpha = 1;
      }
    },
  };
};

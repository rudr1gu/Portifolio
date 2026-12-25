import type { SegmentWriter } from '../segments';
import type { Env, Extras, V3 } from '../types';

/** Arestas de uma caixa. As três do fundo ficam ocultas, como em uma vista isométrica. */
export const boxEdges = (
  w: SegmentWriter,
  [x0, y0, z0]: V3,
  [x1, y1, z1]: V3,
  opacity: number,
  accent = 0,
  hidden = 0,
) => {
  crate(w, [x0, y0, z0], [x1, y1, z1], opacity, accent);
  w.line(x1, y1, z0, x1, y1, z1, hidden, accent);
  w.line(x1, y0, z0, x1, y1, z0, hidden, accent);
  w.line(x0, y1, z0, x1, y1, z0, hidden, accent);
};

/** Caixa só com as nove arestas visíveis: gasta menos segmentos que boxEdges */
export const crate = (
  w: SegmentWriter,
  [x0, y0, z0]: V3,
  [x1, y1, z1]: V3,
  opacity: number,
  accent = 0,
  alert = 0,
) => {
  w.line(x0, y0, z0, x1, y0, z0, opacity, accent, alert);
  w.line(x0, y0, z0, x0, y1, z0, opacity, accent, alert);
  w.line(x0, y0, z1, x1, y0, z1, opacity, accent, alert);
  w.line(x0, y0, z1, x0, y1, z1, opacity, accent, alert);
  w.line(x1, y0, z1, x1, y1, z1, opacity, accent, alert);
  w.line(x0, y1, z1, x1, y1, z1, opacity, accent, alert);
  w.line(x0, y0, z0, x0, y0, z1, opacity, accent, alert);
  w.line(x1, y0, z0, x1, y0, z1, opacity, accent, alert);
  w.line(x0, y1, z0, x0, y1, z1, opacity, accent, alert);
};

/** As três faces visíveis de uma caixa, para esconder o que está atrás */
export const boxFaces = (
  extras: Extras,
  [x0, y0, z0]: V3,
  [x1, y1, z1]: V3,
  opacity: number,
  highlight = 0,
  bias = 0.5,
) => {
  if (opacity <= 0.01) return;
  const faces: V3[][] = [
    [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]],
    [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]],
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
  ];
  for (const points of faces) {
    extras.faces.push({ points, fill: 'solid', opacity, bias });
    if (highlight > 0.01) {
      extras.faces.push({ points, fill: 'accent', opacity: opacity * highlight * 0.22, bias: bias - 0.01 });
    }
  }
};

/** O contorno das três faces visíveis em um polígono só, para formas com muitas caixas */
export const crateFace = (
  extras: Extras,
  [x0, y0, z0]: V3,
  [x1, y1, z1]: V3,
  opacity: number,
  tint = 0,
  role: 'accent' | 'alert' = 'accent',
  bias = 0.7,
) => {
  if (opacity <= 0.01) return;
  const points: V3[] = [
    [x0, y0, z0],
    [x1, y0, z0],
    [x1, y0, z1],
    [x1, y1, z1],
    [x0, y1, z1],
    [x0, y1, z0],
  ];
  extras.faces.push({ points, fill: 'solid', opacity: opacity * 0.94, bias });
  if (tint > 0.02) extras.faces.push({ points, fill: role, opacity: opacity * tint * 0.26, bias: bias - 0.01 });
};

interface PrismStyle {
  opacity?: number;
  accent?: number;
  /** Opacidade das arestas de trás */
  hidden?: number;
  bias?: number;
}

/** Prisma reto de base convexa (anti-horária). Esconde as faces de trás conforme o ângulo da câmera. */
export const prism = (
  w: SegmentWriter,
  extras: Extras,
  env: Env,
  base: readonly (readonly [number, number])[],
  z0: number,
  z1: number,
  presence: number,
  { opacity = 0.9, accent = 0, hidden = 0, bias = 0.5 }: PrismStyle = {},
) => {
  const n = base.length;
  const sin = Math.sin(env.yaw);
  const cos = Math.cos(env.yaw);
  const visible = base.map(([ax, ay], i) => {
    const [bx, by] = base[(i + 1) % n];
    return (by - ay) * sin - (bx - ax) * cos < 0;
  });

  const show = (points: V3[]) => {
    if (presence <= 0.01) return;
    extras.faces.push({ points, fill: 'solid', opacity: presence * 0.94, bias });
    if (accent > 0.02) extras.faces.push({ points, fill: 'accent', opacity: presence * accent * 0.2, bias: bias - 0.01 });
  };

  base.forEach(([ax, ay], i) => {
    const [bx, by] = base[(i + 1) % n];
    const corner = visible[i] || visible[(i + n - 1) % n];
    w.line(ax, ay, z1, bx, by, z1, opacity, accent);
    w.line(ax, ay, z0, bx, by, z0, visible[i] ? opacity : hidden, accent);
    w.line(ax, ay, z0, ax, ay, z1, corner ? opacity : hidden, accent);
    if (visible[i]) show([[ax, ay, z0], [bx, by, z0], [bx, by, z1], [ax, ay, z1]]);
  });
  show(base.map(([x, y]): V3 => [x, y, z1]));
};

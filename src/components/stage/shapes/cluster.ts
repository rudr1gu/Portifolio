import { approach, clamp, noise } from '../math';
import type { Shape, V3 } from '../types';
import { crate, crateFace } from './helpers';

// Cluster Kubernetes no EKS: três nós, cada um com espaço para seis pods
export const NODES = 3;
const COLUMNS = 2;
const ROWS = 3;
export const POD_LIMIT = NODES * COLUMNS * ROWS;

const STEP = 1.85;
const POD = 1.25;
const NODE_W = COLUMNS * STEP + 0.35;
const NODE_D = ROWS * STEP + 0.35;
const NODE_GAP = 1.05;
const FLOOR = 0.4;
const PLANE_Z = 5.4;
const PLANE_Y = NODE_D / 2 + 0.6;

const nodeX = (node: number) => (node - (NODES - 1) / 2) * (NODE_W + NODE_GAP);
const HALF_W = nodeX(NODES - 1) + NODE_W / 2 + 0.7;
const HALF_D = NODE_D / 2 + 1.2;

/** O agendador espalha as réplicas entre os nós, um de cada vez */
const seats = Array.from({ length: POD_LIMIT }, (_, pod) => {
  const node = pod % NODES;
  const seat = Math.floor(pod / NODES);
  return {
    node,
    x: nodeX(node) + ((seat % COLUMNS) - (COLUMNS - 1) / 2) * STEP,
    y: (Math.floor(seat / COLUMNS) - (ROWS - 1) / 2) * STEP,
  };
});

/** Estado animado de cada pod */
const pods = seats.map(() => ({ level: 0, alert: 0, fresh: 0, wait: 0, wanted: false }));

export const cluster: Shape = {
  heightOrder: 0,

  bounds: () => [
    [-HALF_W, -HALF_D, -0.4],
    [HALF_W, -HALF_D, -0.4],
    [-HALF_W, HALF_D, 0],
    [HALF_W, HALF_D, 0],
    [HALF_W - 1, PLANE_Y, PLANE_Z + 0.9],
    [-HALF_W + 1, PLANE_Y, PLANE_Z + 0.9],
  ],

  draw(w, _p, env, extras, presence) {
    const plate = { min: [-HALF_W, -HALF_D, -0.4] as V3, max: [HALF_W, HALF_D, -0.05] as V3 };
    crate(w, plate.min, plate.max, 0.6);
    crateFace(extras, plate.min, plate.max, presence, 0, 'accent', 9);
    extras.labels.push({ at: [-HALF_W, -HALF_D, -0.4], text: 'AWS EKS', opacity: presence, align: 'left', dy: 20 });

    const calling = new Array<number>(NODES).fill(0);
    pods.forEach((pod, i) => {
      const state = env.pods[i] ?? 'off';
      const wanted = state === 'up';
      if (wanted && !pod.wanted) pod.wait = 0.45 + (i % 6) * 0.05;
      pod.wanted = wanted;
      pod.wait = Math.max(0, pod.wait - env.dt);
      const growing = wanted && pod.wait <= 0;
      if (growing && pod.level < 0.3) pod.fresh = 1;
      pod.level = approach(pod.level, growing ? 1 : 0, state === 'down' ? 4 : 7, env.dt);
      pod.alert = approach(pod.alert, state === 'down' ? 1 : 0, state === 'down' ? 16 : 5, env.dt);
      pod.fresh = approach(pod.fresh, 0, 1.1, env.dt);
      if (wanted && pod.level < 0.9) calling[seats[i].node] = Math.max(calling[seats[i].node], clamp(1 - pod.wait * 1.6));
    });

    for (let node = 0; node < NODES; node++) {
      const x = nodeX(node);
      const min: V3 = [x - NODE_W / 2, -NODE_D / 2, 0];
      const max: V3 = [x + NODE_W / 2, NODE_D / 2, FLOOR];
      crate(w, min, max, 0.9);
      crateFace(extras, min, max, presence, 0, 'accent', 4.2);
      if (!env.small) {
        extras.labels.push({
          at: [x, -NODE_D / 2, 0],
          text: `nó ${node + 1}`,
          opacity: presence * 0.75,
          align: 'center',
          dy: 11,
        });
      }

      // Ordem do control plane para o nó, enquanto um pod está sendo criado
      const on = calling[node];
      w.line(x, PLANE_Y, FLOOR, x, PLANE_Y, PLANE_Z, 0.4, on);
      w.line(x, PLANE_Y, FLOOR, x, NODE_D / 2, FLOOR, 0.4, on);
      if (on > 0.05) {
        const t = (env.time * 1.8) % 1;
        const z = (value: number) => PLANE_Z + (FLOOR - PLANE_Z) * clamp(value);
        extras.lines.push({
          a: [x, PLANE_Y, z(t - 0.25)],
          b: [x, PLANE_Y, z(t)],
          opacity: presence * on,
          role: 'accent',
          width: 3,
        });
      }
    }

    const bar = { min: [-HALF_W + 1, PLANE_Y - 0.5, PLANE_Z] as V3, max: [HALF_W - 1, PLANE_Y + 0.5, PLANE_Z + 0.55] as V3 };
    const busy = Math.max(...calling);
    crate(w, bar.min, bar.max, 0.95, 0.3 + busy * 0.7);
    crateFace(extras, bar.min, bar.max, presence, 0.3 + busy * 0.7);
    extras.labels.push({
      // No celular não sobra espaço à esquerda da barra: o nome vai para baixo dela
      at: env.small ? bar.min : [-HALF_W + 0.6, PLANE_Y, PLANE_Z + 0.3],
      text: 'Kubernetes',
      opacity: presence,
      role: busy > 0.4 ? 'accent' : 'line',
      align: env.small ? 'left' : 'right',
      dy: env.small ? 16 : 0,
      knockout: env.small,
    });

    pods.forEach((pod, i) => {
      const { x, y } = seats[i];
      const half = POD / 2;
      const shown = clamp(pod.level * 4);
      // Marca do espaço livre no nó
      const free = 0.24 * (1 - shown);
      w.line(x - half, y - half, FLOOR, x + half, y - half, FLOOR, free);
      w.line(x + half, y - half, FLOOR, x + half, y + half, FLOOR, free);
      w.line(x + half, y + half, FLOOR, x - half, y + half, FLOOR, free);
      w.line(x - half, y + half, FLOOR, x - half, y - half, FLOOR, free);

      const request = Math.max(0, Math.sin(env.time * (0.7 + noise(i) * 0.5) + i * 2.4)) ** 14;
      const accent = Math.max(pod.fresh, request * 0.9) * (1 - pod.alert);
      const min: V3 = [x - half, y - half, FLOOR];
      const max: V3 = [x + half, y + half, FLOOR + POD * pod.level];
      crate(w, min, max, shown, accent, pod.alert);
      crateFace(extras, min, max, presence * shown, pod.alert > 0.3 ? pod.alert * 2 : 0.25 + accent, pod.alert > 0.3 ? 'alert' : 'accent');
    });
  },
};

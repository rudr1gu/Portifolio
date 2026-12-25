import { clamp } from '../math';
import type { Shape, V3 } from '../types';

// Vista explodida da stack, uma placa por camada (data/stack.ts)
const W = 8;
const D = 5.6;
const GAP = 2.05;
const COUNT = 5;
const CELLS_X = [10, 14, 8, 6, 5];
const CELLS_Y = [7, 9, 6, 4, 4];

export const lift = new Array<number>(COUNT).fill(0);

export const layers: Shape = {
  bounds: () => [
    [-W / 2, -D / 2, 0],
    [W / 2, -D / 2, 0],
    [-W / 2, D / 2, 0],
    [W / 2, D / 2, (COUNT - 1) * GAP + 0.6],
    [-W / 2, D / 2, (COUNT - 1) * GAP + 0.6],
    [W / 2, -D / 2, (COUNT - 1) * GAP],
  ],

  draw(w, _p, env, extras, presence) {
    for (let layer = 0; layer < COUNT; layer++) {
      // A distância até a camada ativa define o quanto ela acende e sobe
      const on = env.layer < 0 ? 0 : clamp(1 - Math.abs(env.layer - layer));
      lift[layer] += (on - lift[layer]) * clamp(env.dt * 9);
      const active = lift[layer];
      const z = (COUNT - 1 - layer) * GAP + active * 0.45;
      const x0 = -W / 2 - active * 0.25;
      const y0 = -D / 2 - active * 0.25;
      const x1 = W / 2;
      const y1 = D / 2;
      const corners: V3[] = [
        [x0, y0, z],
        [x1, y0, z],
        [x1, y1, z],
        [x0, y1, z],
      ];
      corners.forEach((corner, i) => w.line(...corner, ...corners[(i + 1) % 4], 1, active));
      const thickness = 0.22;
      w.line(x0, y0, z - thickness, x1, y0, z - thickness, 0.7, active);
      w.line(x0, y0, z - thickness, x0, y1, z - thickness, 0.7, active);
      w.line(x0, y0, z - thickness, x0, y0, z, 0.9, active);
      w.line(x1, y0, z - thickness, x1, y0, z, 0.9, active);
      w.line(x0, y1, z - thickness, x0, y1, z, 0.9, active);
      for (let i = 1; i < CELLS_X[layer]; i++) {
        const x = x0 + ((x1 - x0) * i) / CELLS_X[layer];
        w.line(x, y0, z, x, y1, z, 0.2 + active * 0.35, active);
      }
      for (let i = 1; i < CELLS_Y[layer]; i++) {
        const y = y0 + ((y1 - y0) * i) / CELLS_Y[layer];
        w.line(x0, y, z, x1, y, z, 0.2 + active * 0.35, active);
      }
      extras.faces.push({ points: corners, fill: 'solid', opacity: presence * 0.88, bias: 2.2 });
      if (active > 0.01) extras.faces.push({ points: corners, fill: 'accent', opacity: presence * active * 0.16, bias: 2.1 });
      if (layer < COUNT - 1) {
        const below = (COUNT - 2 - layer) * GAP;
        for (const [x, y] of [
          [-W / 2, -D / 2],
          [W / 2, -D / 2],
          [-W / 2, D / 2],
        ]) {
          extras.lines.push({ a: [x, y, z - thickness], b: [x, y, below], opacity: presence * 0.35, dash: true });
        }
      }
    }
  },
};

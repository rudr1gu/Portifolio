import type { Shape, V3 } from '../types';

// O símbolo </> do site, em estrutura de arame
const STROKES: [readonly [number, number], readonly [number, number]][] = [
  [[-2.5, 3.5], [-4.6, 1.75]],
  [[-4.6, 1.75], [-2.5, 0]],
  [[0.85, 3.9], [-0.85, -0.4]],
  [[2.5, 3.5], [4.6, 1.75]],
  [[4.6, 1.75], [2.5, 0]],
];

const HALF = 0.27;
const DEPTH = 0.5;
const BAYS = 6;

export const glyph: Shape = {
  bounds: () => [
    [-4.9, -DEPTH, -0.5],
    [4.9, -DEPTH, -0.5],
    [-4.9, DEPTH, 4],
    [4.9, DEPTH, 4],
  ],

  draw(w) {
    for (const [[ax, az], [bx, bz]] of STROKES) {
      const length = Math.hypot(bx - ax, bz - az);
      const nx = (-(bz - az) / length) * HALF;
      const nz = ((bx - ax) / length) * HALF;
      const rail = (t: number, side: number, y: number): V3 => [
        ax + (bx - ax) * t + nx * side,
        y,
        az + (bz - az) * t + nz * side,
      ];
      for (let i = 0; i <= BAYS; i++) {
        const t = i / BAYS;
        w.line(...rail(t, 1, -DEPTH), ...rail(t, -1, -DEPTH), 0.95);
        w.line(...rail(t, 1, DEPTH), ...rail(t, -1, DEPTH), 0.4);
        w.line(...rail(t, 1, -DEPTH), ...rail(t, 1, DEPTH), 0.6);
        w.line(...rail(t, -1, -DEPTH), ...rail(t, -1, DEPTH), 0.6);
        if (i === BAYS) continue;
        const next = (i + 1) / BAYS;
        for (const side of [1, -1]) {
          w.line(...rail(t, side, -DEPTH), ...rail(next, side, -DEPTH), 1, 1);
          w.line(...rail(t, side, DEPTH), ...rail(next, side, DEPTH), 0.45, 0.4);
        }
        const flip = i % 2 ? 1 : -1;
        w.line(...rail(t, flip, -DEPTH), ...rail(next, -flip, -DEPTH), 0.55);
      }
    }
  },
};

import { clamp } from '../math';
import type { Shape, V3 } from '../types';
import { crate, crateFace } from './helpers';

// Esteira de entrega: cada pacote passa por todas as etapas antes da produção
const STAGES = ['build', 'testes', 'SonarQube', 'Fortify', 'Trivy', 'deploy'];
const STEP = 3.5;
const FIRST = (-STEP * (STAGES.length - 1)) / 2;
const END = -FIRST + 2.6;
const LENGTH = END * 2;
const HALF_W = 1.35;
const TOP = 3.3;
const ROLLERS = 34;
const PACKAGES = 4;
const SIZE = 1.35;
const SPEED = 1.25;
/** Etapa em que a vulnerabilidade aparece e tempo parado até corrigir */
const CHECK = 3;
const HOLD = 2.2;

const stageX = (stage: number) => FIRST + stage * STEP;

const belt = { travel: 0, hold: 0 };
/** O segundo pacote carrega a vulnerabilidade a cada volta */
const packages = Array.from({ length: PACKAGES }, (_, i) => ({ phase: (i * LENGTH) / PACKAGES, flawed: i === 1, fixedLap: -1 }));

export const pipeline: Shape = {
  heightOrder: 0,

  bounds: () => [
    [-END, -HALF_W, 0],
    [END, -HALF_W, 0],
    [-END, HALF_W, 0],
    [stageX(0), HALF_W, TOP + 0.8],
    [stageX(5), HALF_W, TOP + 1],
    [END, HALF_W, 0],
  ],

  draw(w, _p, env, extras, presence) {
    const before = belt.travel;
    if (belt.hold > 0) belt.hold = Math.max(0, belt.hold - env.dt);
    else belt.travel += env.dt * SPEED;

    const states = packages.map((item) => {
      const total = item.phase + belt.travel;
      const lap = Math.floor(total / LENGTH);
      let x = (total % LENGTH) - END;
      const previous = ((item.phase + before) % LENGTH) - END;
      if (item.flawed && item.fixedLap !== lap && previous <= stageX(CHECK) && x >= stageX(CHECK)) {
        // Encontrou a falha: a esteira para até a correção
        belt.hold = HOLD;
        belt.travel -= x - stageX(CHECK);
        x = stageX(CHECK);
        item.fixedLap = lap;
      }
      const stuck = item.flawed && Math.abs(x - stageX(CHECK)) < 0.05 ? clamp(belt.hold / 0.5) : 0;
      return { x, stuck };
    });

    // Leito da esteira, em trechos para respeitar a profundidade
    const pieces = 8;
    for (let i = 0; i < pieces; i++) {
      const from = -END + (LENGTH * i) / pieces;
      const to = from + LENGTH / pieces;
      w.line(from, -HALF_W, 0.35, to, -HALF_W, 0.35, 0.85);
      w.line(from, HALF_W, 0.35, to, HALF_W, 0.35, 0.6);
      w.line(from, -HALF_W, 0, to, -HALF_W, 0, 0.85);
    }
    w.line(-END, -HALF_W, 0, -END, -HALF_W, 0.35, 0.85);
    w.line(END, -HALF_W, 0, END, -HALF_W, 0.35, 0.85);
    w.line(-END, -HALF_W, 0.35, -END, HALF_W, 0.35, 0.85);
    w.line(END, -HALF_W, 0.35, END, HALF_W, 0.35, 0.85);
    for (let i = 0; i < ROLLERS; i++) {
      const x = -END + ((((i + 0.5) * LENGTH) / ROLLERS + belt.travel) % LENGTH);
      w.line(x, -HALF_W, 0.35, x, HALF_W, 0.35, 0.22);
    }

    STAGES.forEach((name, stage) => {
      const x = stageX(stage);
      const near = Math.max(...states.map((item) => clamp(1.35 - Math.abs(item.x - x))));
      const stuck = stage === CHECK ? Math.max(...states.map((item) => item.stuck)) : 0;
      const accent = near * (1 - stuck);
      const [y0, y1] = [-HALF_W - 0.3, HALF_W + 0.3];
      const depth = 0.22;
      // Pórtico: duas molduras ligadas nos cantos
      for (const [side, opacity] of [
        [-depth, 0.95],
        [depth, 0.6],
      ]) {
        w.line(x + side, y0, 0, x + side, y0, TOP, opacity, accent, stuck);
        w.line(x + side, y1, 0, x + side, y1, TOP, opacity, accent, stuck);
        w.line(x + side, y0, TOP, x + side, y1, TOP, opacity, accent, stuck);
      }
      for (const y of [y0, y1]) {
        w.line(x - depth, y, TOP, x + depth, y, TOP, 0.9, accent, stuck);
        w.line(x - depth, y, 0, x + depth, y, 0, 0.6, accent, stuck);
      }
      extras.labels.push({
        at: [x, y1, TOP],
        text: name,
        opacity: presence * (env.small ? Math.max(near, stuck) : 0.85 + near * 0.15),
        role: stuck > 0.3 ? 'alert' : near > 0.4 ? 'accent' : 'line',
        align: 'center',
        dy: -15,
      });
    });

    states.forEach(({ x, stuck }) => {
      const passed = STAGES.filter((_, stage) => x > stageX(stage) + 0.3).length / STAGES.length;
      const edge = clamp((x + END) / 1.4) * clamp((END - x) / 1.4);
      const half = SIZE / 2;
      const min: V3 = [x - half, -half, 0.35];
      const max: V3 = [x + half, half, 0.35 + SIZE * 0.8];
      const accent = passed * (1 - stuck);
      crate(w, min, max, edge, accent, stuck);
      crateFace(extras, min, max, presence * edge, stuck > 0.3 ? stuck * 2 : accent * 1.4, stuck > 0.3 ? 'alert' : 'accent');
    });
  },
};

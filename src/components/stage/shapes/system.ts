import { clamp, noise, ramp } from '../math';
import type { Params, Shape, V3 } from '../types';
import { boxFaces, crate } from './helpers';

// Um sistema em produção: servidores empilhados com tráfego correndo pelas arestas
const SPACING = 2.1;
const FLOOR = 1.55;
/** Altura de cada bloco. A primeira linha é a mais próxima de quem olha. */
const LEVELS = [
  [1, 2, 2, 1],
  [3, 4, 3, 2],
  [4, 6, 5, 3],
];
const NX = LEVELS[0].length;
const NY = LEVELS.length;
const levelAt = (i: number, j: number) => LEVELS[j]?.[i] ?? 0;

/** Blocos novos, na ordem em que são montados: coluna, linha, andar */
const ADDED = [
  [0, 0, 1],
  [3, 0, 1],
  [1, 0, 2],
  [3, 1, 2],
  [0, 1, 3],
  [3, 2, 3],
  [2, 2, 5],
] as const;

const nodes: V3[] = [];
const index = new Map<string, number>();
const nodeAt = (i: number, j: number, k: number) => {
  const key = `${i},${j},${k}`;
  let id = index.get(key);
  if (id === undefined) {
    id = nodes.length;
    index.set(key, id);
    nodes.push([i * SPACING, j * SPACING, k * FLOOR]);
  }
  return id;
};

const edges = new Map<string, { a: number; b: number; visible: boolean }>();
const addEdge = (a: number, b: number, visible: boolean) => {
  const key = a < b ? `${a}-${b}` : `${b}-${a}`;
  const edge = edges.get(key);
  if (edge) edge.visible ||= visible;
  else edges.set(key, { a, b, visible });
};

const faces: { points: V3[]; centre: V3 }[] = [];
/** Gavetas na frente de cada servidor, com um led no fim */
const slots: { a: V3; b: V3; centre: V3; led: boolean; seed: number }[] = [];
const mix = (a: V3, b: V3, t = 0.5): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const addFace = (corners: number[], front: boolean) => {
  corners.forEach((corner, i) => addEdge(corner, corners[(i + 1) % 4], true));
  const points = corners.map((id) => nodes[id]);
  const centre = mix(points[0], points[2]);
  faces.push({ points, centre });
  if (!front) return;
  for (const height of [0.36, 0.66]) {
    const from = mix(points[0], points[3], height);
    const to = mix(points[1], points[2], height);
    const seed = slots.length;
    slots.push({ a: mix(from, to, 0.16), b: mix(from, to, 0.64), centre, led: false, seed });
    if (noise(seed * 1.9) > 0.5) slots.push({ a: mix(from, to, 0.76), b: mix(from, to, 0.84), centre, led: true, seed });
  }
};

for (let j = 0; j < NY; j++) {
  for (let i = 0; i < NX; i++) {
    const height = levelAt(i, j);
    for (let k = 0; k < height; k++) {
      const [a, b, c, d] = [nodeAt(i, j, k), nodeAt(i + 1, j, k), nodeAt(i + 1, j + 1, k), nodeAt(i, j + 1, k)];
      const [e, f, g, h] = [nodeAt(i, j, k + 1), nodeAt(i + 1, j, k + 1), nodeAt(i + 1, j + 1, k + 1), nodeAt(i, j + 1, k + 1)];
      addEdge(a, b, false);
      addEdge(b, c, false);
      addEdge(c, d, false);
      addEdge(d, a, false);
      addEdge(c, g, false);
      if (levelAt(i, j - 1) <= k) addFace([a, b, f, e], true);
      if (levelAt(i - 1, j) <= k) addFace([a, d, h, e], true);
    }
    addFace(
      [nodeAt(i, j, height), nodeAt(i + 1, j, height), nodeAt(i + 1, j + 1, height), nodeAt(i, j + 1, height)],
      false,
    );
  }
}

const allEdges = [...edges.values()];
const neighbours: number[][] = nodes.map(() => []);
for (const { a, b, visible } of allEdges) {
  if (!visible) continue;
  neighbours[a].push(b);
  neighbours[b].push(a);
}

/** Ponto que falha: no meio da fachada, para ficar bem visível */
const FAULT = nodes[nodeAt(2, 1, 3)];
const toFault = (p: V3) => Math.hypot(p[0] - FAULT[0], p[1] - FAULT[1], p[2] - FAULT[2]);
const REACH = 4.4;

interface Packet {
  from: number;
  to: number;
  t: number;
  speed: number;
}
const walkable = nodes.map((_, i) => i).filter((i) => neighbours[i].length > 1);
const packets: Packet[] = Array.from({ length: 30 }, (_, i) => {
  const from = walkable[Math.floor(noise(i * 5.7 + 1) * walkable.length)];
  const options = neighbours[from];
  return { from, to: options[Math.floor(noise(i * 2.3) * options.length)], t: noise(i), speed: 0.5 + noise(i + 40) * 0.5 };
});

const failureAt = (distance: number, p: Params) => {
  const fault = p.incident * (1 - ramp(p.heal, 0.02, 0.45));
  return fault * Math.pow(1 - clamp((distance - 0.3) / REACH), 1.25);
};

/** Onda verde que sai do ponto corrigido e percorre a estrutura */
const repairAt = (distance: number, p: Params) => {
  if (p.heal <= 0.01 || p.heal >= 0.99) return 0;
  const front = p.heal * 13;
  return Math.exp(-((distance - front) ** 2) / 2.6) * (1 - ramp(p.heal, 0.75, 0.98));
};

export const system: Shape = {
  heightOrder: 0,

  bounds: () => {
    const [w, d] = [NX * SPACING, NY * SPACING];
    return [
      [0, 0, 0],
      [w, 0, 0],
      [0, d, 0],
      [w, d, 0],
      [SPACING, 2 * SPACING, 6 * FLOOR],
      [2 * SPACING, d, 6 * FLOOR],
      [0, d, 4 * FLOOR],
      [w, d, 4 * FLOOR],
    ];
  },

  draw(w, p, env, extras, presence) {
    for (const face of faces) {
      const distance = toFault(face.centre);
      const alert = failureAt(distance, p);
      const accent = repairAt(distance, p);
      extras.faces.push({ points: face.points, fill: 'solid', opacity: presence * 0.86, bias: 1.15 });
      if (alert > 0.02) extras.faces.push({ points: face.points, fill: 'alert', opacity: presence * alert * 0.34, bias: 1.14 });
      if (accent > 0.02) extras.faces.push({ points: face.points, fill: 'accent', opacity: presence * accent * 0.24, bias: 1.13 });
    }

    for (const { a, b, visible } of allEdges) {
      const distance = toFault(mix(nodes[a], nodes[b]));
      w.line(...nodes[a], ...nodes[b], visible ? 0.85 : 0, visible ? repairAt(distance, p) : 0, failureAt(distance, p));
    }

    for (const { a, b, centre, led, seed } of slots) {
      const alert = failureAt(toFault(centre), p);
      const blink = led ? 0.45 + 0.55 * Math.max(0, Math.sin(env.time * (1.2 + noise(seed) * 2.2) + seed)) : 0.26;
      w.line(...a, ...b, blink, led ? 1 : 0, alert);
    }

    // Blocos novos: descem e se encaixam no que já existia
    ADDED.forEach(([i, j, k], order) => {
      const t = ramp(p.build, 0.34 + order * 0.055, 0.66 + order * 0.055);
      const drop = (1 - t) ** 2 * 5;
      const min: V3 = [i * SPACING, j * SPACING, k * FLOOR + drop];
      const max: V3 = [(i + 1) * SPACING, (j + 1) * SPACING, (k + 1) * FLOOR + drop];
      const opacity = clamp(t * 2.5);
      crate(w, min, max, opacity, 1);
      boxFaces(extras, min, max, presence * opacity, 1, 1.12);
    });

    // Tráfego: trava perto da falha e volta ao normal depois da correção
    for (const packet of packets) {
      const a = nodes[packet.from];
      const b = nodes[packet.to];
      const at = mix(a, b, packet.t);
      const jam = failureAt(toFault(at), p);
      packet.t += env.dt * packet.speed * (1 - clamp(jam * 1.4) * 0.97);
      if (packet.t >= 1) {
        const options = neighbours[packet.to].filter((n) => n !== packet.from);
        const next = options[Math.floor(Math.random() * options.length)] ?? packet.from;
        packet.from = packet.to;
        packet.to = next;
        packet.t = 0;
      }
      extras.lines.push({
        a: mix(a, b, Math.max(0, packet.t - 0.3)),
        b: at,
        opacity: presence,
        role: jam > 0.22 ? 'alert' : 'accent',
        width: 2.6,
      });
    }

    const fault = failureAt(0, p);
    if (fault > 0.02) {
      const beat = 0.5 + 0.5 * Math.sin(env.time * 5);
      extras.dots.push({ at: FAULT, opacity: fault * presence, role: 'alert', size: 6 });
      extras.dots.push({ at: FAULT, opacity: fault * presence * 0.35 * (1 - beat), role: 'alert', size: 10 + beat * 20 });
    }
  },
};

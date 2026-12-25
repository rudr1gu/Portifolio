import { clamp, lerp, ramp } from '../math';
import type { Shape, V3 } from '../types';
import { prism } from './helpers';

/**
 * Arquitetura Hexagonal do serviço github.com/rudr1gu/user-conectados:
 * domínio no centro, casos de uso em volta e adaptadores encaixados nas portas.
 */
type Point = readonly [number, number];
const RAD = Math.PI / 180;
const FLAT = Math.cos(30 * RAD);

const hexagonOf = (radius: number): Point[] =>
  Array.from({ length: 6 }, (_, i) => [
    Math.cos((i * 60 + 30) * RAD) * radius,
    Math.sin((i * 60 + 30) * RAD) * radius,
  ]);

const TIERS = [
  { id: 'infraestrutura', radius: 5.2, z0: 0, z1: 0.45, bias: 6 },
  { id: 'aplicação', radius: 3.6, z0: 0.45, z1: 1.4, bias: 3.2 },
  { id: 'domínio', radius: 1.95, z0: 1.4, z1: 3.1, bias: 1.8 },
].map((tier) => ({ ...tier, base: hexagonOf(tier.radius) }));
const [OUTER, MIDDLE, CORE] = TIERS;

/** Porta de cada lado. Sem adaptador = porta livre. */
const PORTS: { angle: number; adapter?: string }[] = [
  { angle: 0, adapter: 'MySQL' },
  { angle: 60, adapter: 'BCrypt' },
  { angle: 120 },
  { angle: 180, adapter: 'API REST' },
  { angle: 240 },
  { angle: 300, adapter: 'JWT' },
];
const DOCKED = OUTER.radius * FLAT + 1.05;
const AWAY = DOCKED + 4;
const CYCLE = 4.2;

/** Ponto em um lado: distância do centro e deslocamento lateral */
const onSide = (angle: number, distance: number, across = 0): Point => {
  const [cos, sin] = [Math.cos(angle * RAD), Math.sin(angle * RAD)];
  return [cos * distance - sin * across, sin * distance + cos * across];
};

const path = (points: V3[], t: number): [V3, V3] => {
  const at = (value: number): V3 => {
    const x = clamp(value) * (points.length - 1);
    const i = Math.min(Math.floor(x), points.length - 2);
    const k = x - i;
    const [a, b] = [points[i], points[i + 1]];
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  };
  return [at(t - 0.16), at(t)];
};
const INBOUND: V3[] = [
  [-DOCKED - 3, 0, 0.9],
  [-DOCKED, 0, 1.35],
  [-MIDDLE.radius * FLAT, 0, 1.45],
  [-CORE.radius * FLAT, 0, 3.1],
];
const OUTBOUND: V3[] = [
  [MIDDLE.radius * FLAT, 0, 1.45],
  [DOCKED - 0.6, 0, 1.35],
];

export const hexagon: Shape = {
  // Degraus: o que é mais alto cobre o que está embaixo
  heightOrder: 2,

  bounds: () => [
    [-DOCKED - 1.2, 0, 0],
    [DOCKED + 1.2, 0, 0],
    [...onSide(60, DOCKED + 1), 0.5],
    [...onSide(120, OUTER.radius), 0],
    [...onSide(240, OUTER.radius), 0],
    [...onSide(300, DOCKED + 1), 0],
    [0, 0, CORE.z1 + 0.5],
  ],

  draw(w, _p, env, extras, presence) {
    const clock = (env.time % CYCLE) / CYCLE;
    const thinking = ramp(clock, 0.36, 0.46) * (1 - ramp(clock, 0.6, 0.76));

    for (const tier of TIERS) {
      prism(w, extras, env, tier.base, tier.z0, tier.z1, presence, {
        opacity: tier === CORE ? 1 : 0.85,
        accent: tier === CORE ? 0.55 + thinking * 0.45 : 0,
        bias: tier.bias,
      });
    }
    // Contorno interno do domínio
    const inner = hexagonOf(CORE.radius * 0.8);
    inner.forEach((a, i) => w.line(...a, CORE.z1, ...inner[(i + 1) % 6], CORE.z1, 0.5, 0.6 + thinking * 0.4));

    PORTS.forEach(({ angle, adapter }, order) => {
      // Trilho da porta, do lado de fora até a aplicação
      for (const across of [-0.62, 0.62]) {
        const from = onSide(angle, MIDDLE.radius * FLAT, across);
        const to = onSide(angle, OUTER.radius * FLAT, across);
        w.line(...from, OUTER.z1, ...to, OUTER.z1, 0.55, adapter ? 0.5 : 0);
      }

      // Os adaptadores chegam de fora e se encaixam quando a cena assenta
      const docked = ramp(presence, 0.1 + order * 0.08, 0.6 + order * 0.08);
      const centre = lerp(AWAY, DOCKED, docked);
      const opacity = adapter ? clamp(docked * 1.6) : 0;
      const busy = adapter === 'API REST' ? ramp(clock, 0.08, 0.16) * (1 - ramp(clock, 0.24, 0.36)) : adapter === 'MySQL' ? ramp(clock, 0.8, 0.88) * (1 - ramp(clock, 0.93, 1)) : 0;
      const corners: Point[] = [
        onSide(angle, centre - 0.85, -1),
        onSide(angle, centre + 0.85, -1),
        onSide(angle, centre + 0.85, 1),
        onSide(angle, centre - 0.85, 1),
      ];
      prism(w, extras, env, corners, 0.1, 1.3, presence * opacity, { opacity: opacity * 0.95, accent: busy, bias: 1.25 });
      for (const across of [-0.36, 0.36]) {
        const from = onSide(angle, centre - 0.85, across);
        const to = onSide(angle, centre - 1.7, across);
        w.line(...from, 0.6, ...to, 0.6, opacity * 0.9, busy);
      }
      if (adapter) {
        extras.labels.push({
          at: [...onSide(angle, centre), 1.3],
          text: adapter,
          opacity: presence * docked,
          role: busy > 0.5 ? 'accent' : 'line',
          align: 'center',
        });
      }
    });

    const pulse = (points: V3[], from: number, to: number) => {
      const t = (clock - from) / (to - from);
      if (t <= 0 || t >= 1.16) return;
      const [a, b] = path(points, t);
      extras.lines.push({ a, b, opacity: presence, role: 'accent', width: 2.8 });
      if (t < 1) extras.dots.push({ at: b, opacity: presence, role: 'accent', size: 4.5 });
    };
    pulse(INBOUND, 0.02, 0.4);
    pulse(OUTBOUND, 0.64, 0.86);

    extras.labels.push({ at: [0, 0, CORE.z1], text: 'domínio', opacity: presence, role: 'accent', align: 'center' });
    if (env.small) return;
    // Nome dos anéis em um canto, longe dos trilhos das portas
    for (const { id, radius, z1 } of [
      { ...MIDDLE, radius: 2.75 },
      { ...OUTER, radius: 4.35 },
    ]) {
      extras.labels.push({ at: [...onSide(270, radius), z1], text: id, opacity: presence * 0.8, align: 'center' });
    }
  },
};

import { clamp, ramp } from '../math';
import type { Params, Shape, V3 } from '../types';
import { boxEdges, boxFaces } from './helpers';

/**
 * Rede Conectados, conforme docs/architecture/containers.puml:
 * clientes > gateway > serviços > Kafka e bancos.
 */
interface Block {
  id: string;
  label: string;
  min: V3;
  max: V3;
}

const block = (id: string, label: string, x: number, y: number, w: number, d: number, h: number): Block => ({
  id,
  label,
  min: [x - w / 2, y - d / 2, 0],
  max: [x + w / 2, y + d / 2, h],
});

const SERVICE_X = 0;
/** Subida para o Kafka: canto de trás do bloco, para não cruzar o nome */
const RISER_X = 0.45;
const DB_X = 5.2;
const BEAM_Z = 3.1;

const blocks: Block[] = [
  block('web', 'Angular', -7, 1.5, 1.3, 1.5, 0.5),
  block('mobile', 'Kotlin', -7, -1.5, 1.3, 1.5, 0.5),
  block('gateway', 'API Gateway', -3.6, 0, 0.9, 5.4, 1.1),
  block('auth', 'Auth', SERVICE_X, 5.4, 1.2, 1.2, 1.1),
  block('profile', 'Profile', SERVICE_X, 3.6, 1.2, 1.2, 1.1),
  block('forum', 'Forum', SERVICE_X, 1.8, 1.2, 1.2, 1.1),
  block('chat', 'Chat', SERVICE_X, 0, 1.2, 1.2, 1.1),
  block('ranking', 'Ranking', SERVICE_X, -1.8, 1.2, 1.2, 1.1),
  block('event', 'Event', SERVICE_X, -3.6, 1.2, 1.2, 1.1),
  block('ai', 'AI', SERVICE_X, -5.4, 1.2, 1.2, 1.1),
];
const byId = Object.fromEntries(blocks.map((b) => [b.id, b]));

const beam = { min: [0.1, -6.2, BEAM_Z] as V3, max: [0.8, 6.2, BEAM_Z + 0.5] as V3 };

const databases = [
  { id: 'mysql', label: 'MySQL', y: 5.4 },
  { id: 'mongo', label: 'MongoDB', y: 1.8 },
  { id: 'redis', label: 'Redis', y: -1.8 },
];
const DB_RADIUS = 0.72;
const DB_HEIGHT = 1;
const RING = 12;

const midY = (id: string) => (byId[id].min[1] + byId[id].max[1]) / 2;
const G = 0.02;

/** Ligações no chão, sempre em ângulo reto */
const links: V3[][] = [
  [[-6.35, 1.5, G], [-4.05, 1.5, G]],
  [[-6.35, -1.5, G], [-4.05, -1.5, G]],
  ...['auth', 'profile', 'forum', 'chat', 'ranking', 'event', 'ai'].map((id): V3[] => {
    const y = midY(id);
    const start = clamp(y, -2.4, 2.4);
    return start === y
      ? [[-3.15, y, G], [-0.6, y, G]]
      : [[-3.15, start, G], [-1.9, start, G], [-1.9, y, G], [-0.6, y, G]];
  }),
  [[0.6, 5.4, G], [DB_X - DB_RADIUS, 5.4, G]],
  [[0.6, 3.6, G], [2.6, 3.6, G], [2.6, 1.8, G]],
  [[0.6, 1.8, G], [DB_X - DB_RADIUS, 1.8, G]],
  [[0.6, 0, G], [2.6, 0, G], [2.6, 1.8, G]],
  [[0.6, -1.8, G], [DB_X - DB_RADIUS, -1.8, G]],
];
const risers = ['forum', 'chat', 'ranking'].map(midY);

/** Caminho de answer.created, em quatro trechos (um por passo do texto) */
const route: V3[][] = [
  [[-6.5, 1.9, 0.5], [-6.5, 1.9, 1.7], [RISER_X, 1.8, 1.7], [RISER_X, 1.8, 1.1]],
  [[RISER_X, 1.8, 1.1], [RISER_X, 1.8, BEAM_Z]],
  [[RISER_X, 1.8, BEAM_Z], [RISER_X, 1.8, BEAM_Z + 0.5], [RISER_X, -1.8, BEAM_Z + 0.5], [RISER_X, -1.8, 1.1]],
  [[0.6, -1.8, 0.55], [DB_X - DB_RADIUS, -1.8, 0.55]],
];

const walk = (leg: V3[], t: number) => {
  const lengths = leg.slice(1).map((q, i) => Math.hypot(q[0] - leg[i][0], q[1] - leg[i][1], q[2] - leg[i][2]));
  let rest = lengths.reduce((sum, l) => sum + l, 0) * clamp(t);
  const points: V3[] = [leg[0]];
  for (let i = 0; i < lengths.length && rest > 0; i++) {
    const k = clamp(rest / lengths[i]);
    const a = leg[i];
    const b = leg[i + 1];
    points.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]);
    rest -= lengths[i];
  }
  return points;
};

/** Quanto cada bloco está ativo para a posição atual da mensagem */
const activity = (id: string, { flow }: Params) => {
  const between = (from: number, to: number) => ramp(flow, from - 0.25, from) * (1 - ramp(flow, to, to + 0.3));
  switch (id) {
    case 'web':
      return between(0.2, 1);
    case 'gateway':
      return between(0.55, 1);
    case 'forum':
      return between(0.95, 2);
    case 'mongo':
      return between(1.7, 2.05);
    case 'kafka':
      return between(1.85, 3);
    case 'ranking':
      return between(2.9, 4.2);
    case 'redis':
      return between(3.9, 9);
    default:
      return 0;
  }
};

export const services: Shape = {
  bounds: () => [
    [-7.7, -2.3, 0],
    [-7.7, 2.3, 0],
    [0, -6.2, 0],
    [0, 6.2, BEAM_Z + 0.9],
    [0, -6.2, BEAM_Z + 0.9],
    [DB_X + 0.8, 5.4, 1],
    [DB_X + 0.8, -1.8, 1],
  ],

  draw(w, p, env, extras, presence) {
    for (const b of blocks) {
      const on = activity(b.id, p);
      boxEdges(w, b.min, b.max, 0.9, on);
      boxFaces(extras, b.min, b.max, presence, on);
      const show = env.small ? on : 1;
      const wide = b.id === 'gateway';
      extras.labels.push({
        at: [(b.min[0] + b.max[0]) / 2 - (wide ? 0 : 0.1), wide ? b.max[1] : (b.min[1] + b.max[1]) / 2, b.max[2]],
        text: b.label,
        opacity: presence * show * (0.8 + on * 0.2),
        role: on > 0.5 ? 'accent' : 'line',
        align: 'center',
        dy: wide ? -22 : env.small ? -20 : 0,
        knockout: env.small,
      });
    }

    // O Kafka passa por cima dos serviços, dividido em partições
    const kafka = activity('kafka', p);
    boxEdges(w, beam.min, beam.max, 0.95, 0.25 + kafka * 0.75);
    boxFaces(extras, beam.min, beam.max, presence, kafka);
    for (let y = -5; y <= 5; y++) {
      w.line(beam.min[0], y, beam.max[2], beam.max[0], y, beam.max[2], 0.45, kafka);
      w.line(beam.min[0], y, beam.min[2], beam.min[0], y, beam.max[2], 0.45, kafka);
    }
    extras.labels.push({
      at: [RISER_X, 6.2, BEAM_Z + 0.5],
      text: 'Kafka',
      opacity: presence * (env.small ? 0.9 : 1),
      role: kafka > 0.5 ? 'accent' : 'line',
      align: 'center',
      dy: -20,
    });
    for (const y of risers) w.line(RISER_X, y, 1.1, RISER_X, y, BEAM_Z, 0.5);

    for (const db of databases) {
      const on = activity(db.id, p);
      const ring = (z: number, i: number): V3 => {
        const angle = (i / RING) * Math.PI * 2;
        return [DB_X + Math.cos(angle) * DB_RADIUS, db.y + Math.sin(angle) * DB_RADIUS, z];
      };
      for (let i = 0; i < RING; i++) {
        w.line(...ring(DB_HEIGHT, i), ...ring(DB_HEIGHT, i + 1), 0.9, on);
        w.line(...ring(DB_HEIGHT * 0.5, i), ...ring(DB_HEIGHT * 0.5, i + 1), 0.4, on);
        w.line(...ring(0, i), ...ring(0, i + 1), 0.6, on);
      }
      for (const i of [1, 5, 7, 11]) w.line(...ring(0, i), ...ring(DB_HEIGHT, i), 0.8, on);
      const show = env.small ? on : 1;
      extras.labels.push({
        at: [DB_X, db.y, DB_HEIGHT],
        text: db.label,
        opacity: presence * show * (0.8 + on * 0.2),
        role: on > 0.5 ? 'accent' : 'line',
        align: 'center',
        dy: -30,
      });
    }

    for (const path of links) {
      for (let i = 1; i < path.length; i++) w.line(...path[i - 1], ...path[i], 0.42);
    }

    // Rastro da mensagem: cresce com o scroll e fica aceso por onde passou
    if (p.flow > 0.001) {
      route.forEach((leg, i) => {
        const t = clamp(p.flow - i);
        if (t <= 0) return;
        const points = walk(leg, t);
        const recent = clamp(1 - (p.flow - i - 1) * 0.55, 0.3, 1);
        for (let k = 1; k < points.length; k++) {
          extras.lines.push({ a: points[k - 1], b: points[k], opacity: presence * recent, role: 'accent', width: 2.2 });
        }
        if (t < 1 || i === route.length - 1 || p.flow - i - 1 < 0.02) {
          extras.dots.push({ at: points[points.length - 1], opacity: presence, role: 'accent', size: 5 });
        }
      });
    }
  },
};

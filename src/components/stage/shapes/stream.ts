import { PARTITIONS } from '../../../utils/kafka';
import { clamp, noise, ramp, smooth } from '../math';
import type { PublishedEvent, Shape, V3 } from '../types';
import { crate, crateFace } from './helpers';

// Um tópico do Kafka: cada trilha é uma partição, cada bloco é um evento
const PITCH = 1.8;
const LENGTH = 25;
const END = LENGTH / 2;
const SLOTS = 7;
const SPACING = LENGTH / SLOTS;
const WIDTH = 1.15;
const HEIGHT = 0.62;
const HALF = (PARTITIONS * PITCH) / 2;
const RAIL_PIECES = 4;
/** Altura do cluster de destino na migração */
const RISE = 6;
/** Onde um evento publicado cai na trilha */
const ENTRY = -END + 2.6;

interface Slot {
  partition: number;
  phase: number;
  size: number;
  bright: boolean;
  /** Evento do visitante que ocupa este espaço, até sair pela outra ponta */
  key: string;
  lap: number;
  drop: number;
}

const speeds = Array.from({ length: PARTITIONS }, (_, i) => 0.8 + noise(i * 3.1 + 2) * 0.6);
const laneY = (partition: number) => (partition - (PARTITIONS - 1) / 2) * PITCH;

const slots: Slot[] = Array.from({ length: PARTITIONS * SLOTS }, (_, i) => ({
  partition: Math.floor(i / SLOTS),
  phase: (i % SLOTS) * SPACING + noise(i * 1.7) * SPACING * 0.34,
  size: 1.1 + noise(i * 4.3 + 5) * 1.05,
  bright: noise(i * 2.9 + 1) > 0.84,
  key: '',
  lap: 0,
  drop: 1,
}));

const travelled = (slot: Slot, time: number) => slot.phase + time * speeds[slot.partition];
const lapOf = (slot: Slot, time: number) => Math.floor(travelled(slot, time) / LENGTH);
const positionOf = (slot: Slot, time: number) => (travelled(slot, time) % LENGTH) - END;

const place = ({ key, partition }: PublishedEvent, time: number) => {
  const free = slots.filter((slot) => slot.partition === partition && !slot.key);
  if (!free.length) return;
  const distance = (slot: Slot) => Math.abs(positionOf(slot, time) - ENTRY);
  const slot = free.reduce((best, item) => (distance(item) < distance(best) ? item : best));
  Object.assign(slot, { key, drop: 0, lap: lapOf(slot, time) });
};

export const stream: Shape = {
  // Durante a migração há dois andares: tudo que está em cima cobre o que está embaixo
  heightOrder: 4,

  bounds: () => [
    [-END, -HALF, 0],
    [END, -HALF, 0],
    [-END, HALF, 0],
    [END, HALF, 1],
  ],

  draw(w, p, env, extras, presence) {
    while (env.events.length) place(env.events.shift()!, env.time);

    const levels = Array.from({ length: PARTITIONS }, (_, partition) => {
      const turn = (PARTITIONS - 1 - partition) * 0.1;
      return ramp(p.migrate, turn, turn + 0.5);
    });

    const cluster = (z: number, opacity: number, accent: number) => {
      const min: V3 = [-END - 0.7, -HALF - 0.4, z - 0.45];
      const max: V3 = [END + 0.7, HALF + 0.4, z - 0.1];
      crate(w, min, max, opacity * 0.8, accent);
      crateFace(extras, min, max, presence * opacity, accent * 0.35, 'accent', 8);
    };
    cluster(0, p.topic * (1 - 0.62 * ramp(p.migrate, 0.5, 1)), 0);
    cluster(RISE, p.topic * ramp(p.migrate, 0, 0.3), ramp(p.migrate, 0, 0.4));

    levels.forEach((level, partition) => {
      const y = laneY(partition);
      const z = level * RISE;
      const side = PITCH * 0.43;
      for (const edge of [y - side, y + side]) {
        for (let i = 0; i < RAIL_PIECES; i++) {
          const from = -END + (LENGTH * i) / RAIL_PIECES;
          w.line(from, edge, z, from + LENGTH / RAIL_PIECES, edge, z, 0.3, level * 0.5);
        }
      }
      w.line(-END, y - side, z, -END, y + side, z, 0.3, level * 0.5);
      w.line(END, y - side, z, END, y + side, z, 0.3, level * 0.5);
      if (p.topic > 0.01) {
        extras.labels.push({
          at: [-END - 1.9, y, z - 0.45],
          text: env.small ? String(partition) : `partição ${partition}`,
          opacity: presence * p.topic * 0.85,
          align: 'right',
          knockout: p.migrate > 0.01,
        });
      }
    });

    for (const slot of slots) {
      if (slot.key && lapOf(slot, env.time) !== slot.lap) slot.key = '';
      slot.drop = Math.min(1, slot.drop + env.dt * 1.7);

      const x = positionOf(slot, env.time);
      const y = laneY(slot.partition);
      const near = p.wave * Math.exp(-((x - env.px) ** 2 + (y - env.py) ** 2) / 8);
      const falling = 1 - slot.drop;
      const z = levels[slot.partition] * RISE + near * 1.9 + falling * falling * 5;
      const entering = slot.key ? clamp(slot.drop * 3) : smooth((x + END) / 2.4);
      const visible = entering * smooth((END - x) / 2.4);
      const accent = slot.key ? 1 : Math.max(near, slot.bright ? 0.85 : 0);

      const min: V3 = [x - slot.size / 2, y - WIDTH / 2, z];
      const max: V3 = [x + slot.size / 2, y + WIDTH / 2, z + HEIGHT];
      crate(w, min, max, visible * 0.9, accent);
      crateFace(extras, min, max, presence * visible, slot.key ? 2 : accent);
      if (slot.key) {
        extras.labels.push({
          at: [x, y, z + HEIGHT],
          text: slot.key,
          opacity: presence * visible,
          role: 'accent',
          align: 'center',
          dy: -18,
          knockout: true,
        });
      }
    }

    if (p.topic > 0.01) {
      const name = (text: string, z: number, opacity: number, accent = false) =>
        extras.labels.push({
          at: [END * 0.42, -HALF - 0.4, z - 0.45],
          text,
          opacity: presence * opacity,
          role: accent ? 'accent' : 'line',
          align: 'left',
          dy: 18,
          knockout: accent,
        });
      name('Kafka', 0, p.topic);
      name('Amazon MSK', RISE, ramp(p.migrate, 0.1, 0.4), true);
    }
  },
};

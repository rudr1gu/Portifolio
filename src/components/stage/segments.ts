import type { Env, Params, Shape } from './types';

/**
 * Todas as formas são feitas com o mesmo conjunto de segmentos.
 * É isso que permite o tópico do Kafka virar servidor e o servidor virar cluster.
 */
export const SEGMENTS = 520;

export class SegmentBuffer {
  readonly pos = new Float32Array(SEGMENTS * 6);
  readonly opacity = new Float32Array(SEGMENTS);
  readonly accent = new Float32Array(SEGMENTS);
  readonly alert = new Float32Array(SEGMENTS);
}

export class SegmentWriter {
  count = 0;

  constructor(
    readonly buffer: SegmentBuffer,
    private readonly slots: Uint16Array,
    private readonly spares: Uint16Array,
  ) {}

  line(
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    opacity = 1,
    accent = 0,
    alert = 0,
  ) {
    if (this.count >= SEGMENTS) return;
    const slot = this.slots[this.count++];
    const { pos } = this.buffer;
    const o = slot * 6;
    pos[o] = ax;
    pos[o + 1] = ay;
    pos[o + 2] = az;
    pos[o + 3] = bx;
    pos[o + 4] = by;
    pos[o + 5] = bz;
    this.buffer.opacity[slot] = opacity;
    this.buffer.accent[slot] = accent;
    this.buffer.alert[slot] = alert;
  }

  /** Segmentos que a forma não usa ficam invisíveis junto do vizinho */
  finish() {
    const { pos, opacity, accent, alert } = this.buffer;
    for (let i = 0; i < this.spares.length; i += 2) {
      const slot = this.spares[i];
      const source = this.spares[i + 1];
      pos.copyWithin(slot * 6, source * 6, source * 6 + 6);
      opacity[slot] = 0;
      accent[slot] = accent[source];
      alert[slot] = 0;
    }
  }
}

export interface PreparedShape {
  shape: Shape;
  slots: Uint16Array;
  spares: Uint16Array;
}

/**
 * Ordena os segmentos da esquerda para a direita e os distribui pelo conjunto,
 * para que as transformações varram o desenho em vez de embaralhar tudo.
 */
export const prepareShape = (shape: Shape, params: Params, env: Env): PreparedShape => {
  const identity = Uint16Array.from({ length: SEGMENTS }, (_, i) => i);
  const buffer = new SegmentBuffer();
  const writer = new SegmentWriter(buffer, identity, new Uint16Array(0));
  shape.draw(writer, params, env, { faces: [], labels: [], lines: [], dots: [] }, 0);

  const used = writer.count;
  const key = (i: number) => {
    const o = i * 6;
    const { pos } = buffer;
    return (pos[o] + pos[o + 3]) * 0.5 + (pos[o + 1] + pos[o + 4]) * 0.16 + (pos[o + 2] + pos[o + 5]) * 0.08;
  };
  const order = Array.from({ length: used }, (_, i) => i).sort((a, b) => key(a) - key(b));

  const slots = new Uint16Array(SEGMENTS);
  const taken = new Uint8Array(SEGMENTS);
  order.forEach((segment, rank) => {
    const slot = Math.floor((rank * SEGMENTS) / used);
    slots[segment] = slot;
    taken[slot] = 1;
  });

  const spares: number[] = [];
  let source = 0;
  for (let slot = 0; slot < SEGMENTS; slot++) {
    if (taken[slot]) source = slot;
    else spares.push(slot, source);
  }
  return { shape, slots, spares: Uint16Array.from(spares) };
};

/** Partições do tópico desenhado na página */
export const PARTITIONS = 6;

/** murmur2, o mesmo hash do cliente Java do Kafka (org.apache.kafka.common.utils.Utils) */
export const murmur2 = (data: Uint8Array) => {
  const M = 0x5bd1e995;
  const { length } = data;
  const whole = length & ~3;
  let h = 0x9747b28c ^ length;

  for (let i = 0; i < whole; i += 4) {
    let k = data[i] | (data[i + 1] << 8) | (data[i + 2] << 16) | (data[i + 3] << 24);
    k = Math.imul(k, M);
    k ^= k >>> 24;
    h = Math.imul(h, M) ^ Math.imul(k, M);
  }

  const rest = length - whole;
  if (rest > 2) h ^= data[whole + 2] << 16;
  if (rest > 1) h ^= data[whole + 1] << 8;
  if (rest > 0) h = Math.imul(h ^ data[whole], M);

  h = Math.imul(h ^ (h >>> 13), M);
  return h ^ (h >>> 15);
};

/** Partição de uma chave, como no particionador padrão do Kafka */
export const partitionFor = (key: string) => (murmur2(new TextEncoder().encode(key)) & 0x7fffffff) % PARTITIONS;

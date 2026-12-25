import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { PARTITIONS, partitionFor } from '../../../utils/kafka';
import { stageInputs } from '../../stage/bus';
import { useStageScene } from '../../stage/useStageScene';

interface Entry {
  id: number;
  key: string;
  partition: number;
  offset: number;
}

const FIRST_KEY = 'cliente-7';
const VISIBLE = 3;

/** O visitante publica eventos no tópico do desenho. A partição sai do mesmo cálculo do Kafka. */
const TopicDemo = () => {
  const scene = useStageScene();
  const started = useRef(false);
  const [key, setKey] = useState(FIRST_KEY);
  const [log, setLog] = useState<Entry[]>([]);
  const offsets = useRef(new Array<number>(PARTITIONS).fill(0));

  const publish = useCallback((name: string) => {
    const partition = partitionFor(name);
    const offset = offsets.current[partition]++;
    stageInputs.events.push({ key: name, partition });
    setLog((entries) => [{ id: (entries[0]?.id ?? 0) + 1, key: name, partition, offset }, ...entries].slice(0, VISIBLE));
  }, []);

  // O primeiro evento sai sozinho quando o tópico termina de se montar, para mostrar o que o botão faz
  useEffect(() => {
    if (scene !== 'kafka' || started.current) return;
    const timer = setTimeout(() => {
      started.current = true;
      publish(FIRST_KEY);
    }, 900);
    return () => clearTimeout(timer);
  }, [scene, publish]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const name = key.trim();
    if (name) publish(name);
  };

  return (
    <>
      <form onSubmit={submit}>
        <label htmlFor="chave">Chave do evento</label>
        <div className="mt-2 flex gap-3">
          <input
            id="chave"
            className="field"
            value={key}
            maxLength={24}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => setKey(event.target.value)}
          />
          <button type="submit" className="button button-main shrink-0">
            Publicar
          </button>
        </div>
      </form>
      <p className="mt-4 text-base text-muted">
        A mesma chave cai sempre na mesma partição, e isso mantém os eventos dela em ordem. O cálculo é o do
        particionador padrão do Kafka, o murmur2.
      </p>
      <ol aria-live="polite" className="topic-log note">
        {log.map((entry) => (
          <li key={entry.id}>
            <span>partição {entry.partition}</span>
            <span>offset {entry.offset}</span>
            <span className="truncate">{entry.key}</span>
          </li>
        ))}
      </ol>
    </>
  );
};

export default TopicDemo;

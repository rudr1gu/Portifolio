import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { stageInputs } from '../../stage/bus';
import { POD_LIMIT } from '../../stage/shapes/cluster';

const START = 7;
/** Tempo entre a queda de um pod e o pedido de um novo */
const RECOVERY = 1300;

/** Réplicas desejadas x pods no ar. O desenho mostra o mesmo estado. */
const ClusterDemo = () => {
  const [replicas, setReplicas] = useState(START);
  const [down, setDown] = useState<number[]>([]);
  const timers = useRef<number[]>([]);

  const lost = down.filter((pod) => pod < replicas).length;
  const ready = replicas - lost;

  useEffect(() => {
    stageInputs.pods = Array.from({ length: POD_LIMIT }, (_, pod) =>
      pod >= replicas ? 'off' : down.includes(pod) ? 'down' : 'up',
    );
  }, [replicas, down]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const drop = () => {
    const alive = Array.from({ length: replicas }, (_, pod) => pod).filter((pod) => !down.includes(pod));
    if (!alive.length) return;
    const pod = alive[Math.floor(Math.random() * alive.length)];
    setDown((pods) => [...pods, pod]);
    timers.current.push(window.setTimeout(() => setDown((pods) => pods.filter((item) => item !== pod)), RECOVERY));
  };

  return (
    <>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor="replicas">Réplicas</label>
        <output htmlFor="replicas" className="subtitle tabular-nums">
          {replicas}
        </output>
      </div>
      <input
        id="replicas"
        type="range"
        min={1}
        max={POD_LIMIT}
        value={replicas}
        onChange={(event) => setReplicas(Number(event.target.value))}
        className="slider"
        style={{ '--fill': `${((replicas - 1) / (POD_LIMIT - 1)) * 100}%` } as CSSProperties}
      />
      <p className="note overflow-x-auto whitespace-nowrap">kubectl scale deployment api --replicas={replicas}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="button" onClick={drop} className="button">
          Derrubar um pod
        </button>
        <p aria-live="polite" className={lost ? 'text-alert' : 'text-accent'}>
          {ready} de {replicas} no ar
        </p>
      </div>
    </>
  );
};

export default ClusterDemo;

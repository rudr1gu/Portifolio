import type { PodState, PublishedEvent } from './types';

/** Valores que os componentes React enviam ao desenho (lidos a cada quadro) */
export const stageInputs = {
  layer: -1,
  /** Cena mostrada na abertura enquanto uma skill está em foco */
  preview: null as string | null,
  events: [] as PublishedEvent[],
  pods: [] as PodState[],
};

type Listener = (scene: string) => void;
const listeners = new Set<Listener>();

export const subscribeStage = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const publishStage = (scene: string) => listeners.forEach((listener) => listener(scene));

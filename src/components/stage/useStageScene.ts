import { useEffect, useState } from 'react';
import { subscribeStage } from './bus';

/** Cena ativa. Só atualiza o componente quando a cena muda. */
export const useStageScene = () => {
  const [scene, setScene] = useState('inicio');
  useEffect(() => subscribeStage(setScene), []);
  return scene;
};

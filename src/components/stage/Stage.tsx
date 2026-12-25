import { useEffect, useRef } from 'react';
import { createStage } from './engine';

/** Desenho fixo atrás do texto. O conteúdo equivalente está nos textos das seções. */
const Stage = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => (ref.current ? createStage(ref.current) : undefined), []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-0" />;
};

export default Stage;

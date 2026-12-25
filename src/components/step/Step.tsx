import type { ReactNode } from 'react';

interface StepProps {
  /** Cena do desenho que acompanha este texto (stage/scenes.ts) */
  scene: string;
  id?: string;
  side?: 'left' | 'right';
  short?: boolean;
  /** Segundo painel. No celular o desenho aparece entre os dois. */
  extra?: ReactNode;
  children: ReactNode;
}

const Step = ({ scene, id, side = 'left', short = false, extra, children }: StepProps) => (
  <div
    id={id}
    data-scene={scene}
    className={`step ${short ? 'step-short' : ''} ${side === 'right' ? 'step-right' : ''}`}
  >
    <div className="step-text">{children}</div>
    {extra && <div className="step-text step-extra">{extra}</div>}
  </div>
);

export default Step;

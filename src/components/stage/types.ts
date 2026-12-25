export type V3 = readonly [number, number, number];

/** Valores que cada cena controla. Entre duas cenas eles são interpolados pelo scroll. */
export interface Params {
  /** Tópico: quanto os eventos reagem ao ponteiro */
  wave: number;
  /** Tópico: base do cluster e nome das partições */
  topic: number;
  /** Tópico: partições levadas para o Amazon MSK */
  migrate: number;
  /** Sistema: falha, correção e blocos novos */
  incident: number;
  heal: number;
  build: number;
  /** Serviços: posição da mensagem no fluxo (0 a 4) */
  flow: number;
}

export type ShapeId = 'stream' | 'system' | 'hexagon' | 'cluster' | 'pipeline' | 'services' | 'layers' | 'glyph';
export type Light = 'escuro' | 'claro';
export type Role = 'line' | 'accent' | 'alert';
export type PodState = 'off' | 'up' | 'down';

export interface PublishedEvent {
  key: string;
  partition: number;
}

/** Área da tela em que o desenho se encaixa: centro x, centro y, largura, altura (0 a 1) */
export type Box = readonly [number, number, number, number];

export interface Scene {
  id: string;
  shape: ShapeId;
  params?: Partial<Params>;
  /** Rotação em graus */
  yaw: number;
  pitch: number;
  box: Box;
  /** Enquadramento em telas estreitas */
  boxSmall: Box;
  opacity?: number;
  light: Light;
}

export interface Env {
  time: number;
  dt: number;
  /** Rotação atual da câmera, em radianos */
  yaw: number;
  /** Ponteiro projetado no chão do desenho */
  px: number;
  py: number;
  /** Camada da stack em destaque (-1 = nenhuma) */
  layer: number;
  /** Eventos publicados pelo visitante que ainda não entraram no desenho */
  events: PublishedEvent[];
  pods: PodState[];
  small: boolean;
}

export interface Face {
  points: V3[];
  fill: 'solid' | 'accent' | 'alert';
  opacity: number;
  /** Ajuste de profundidade: maior = desenhado antes */
  bias?: number;
}

export interface Label {
  at: V3;
  text: string;
  opacity: number;
  role?: Role;
  align?: CanvasTextAlign;
  dy?: number;
  /** Apaga o desenho atrás do texto */
  knockout?: boolean;
}

export interface Extras {
  faces: Face[];
  labels: Label[];
  lines: { a: V3; b: V3; opacity: number; role?: Role; width?: number; dash?: boolean }[];
  dots: { at: V3; opacity: number; role?: Role; size?: number }[];
}

export interface Shape {
  /**
   * Peso da altura na ordem de desenho. Sem valor, segue a câmera.
   * 0 = só paredes verticais; valores altos = andares sobrepostos.
   */
  heightOrder?: number;
  draw(writer: import('./segments').SegmentWriter, params: Params, env: Env, extras: Extras, presence: number): void;
  /** Pontos extremos usados para enquadrar o desenho */
  bounds(env: Env): V3[];
}

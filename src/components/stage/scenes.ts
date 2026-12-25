import type { Box, Scene } from './types';

/**
 * Roteiro do desenho. Cada cena é ligada ao elemento com data-scene="<id>"
 * e fica completa quando esse elemento está no centro da tela.
 */
const RIGHT: Box = [0.71, 0.53, 0.5, 0.76];
const LEFT: Box = [0.31, 0.52, 0.52, 0.76];
const TOP: Box = [0.5, 0.29, 0.9, 0.4];

/** Enquadramento das prévias na abertura, longe do nome e da lista de skills */
export const PREVIEW = { box: [0.73, 0.345, 0.48, 0.47] as Box, boxSmall: TOP };

export const scenes: Scene[] = [
  {
    id: 'inicio',
    shape: 'stream',
    params: { wave: 1 },
    yaw: 34,
    pitch: 35,
    box: [0.66, 0.34, 1.02, 0.86],
    boxSmall: [0.56, 0.24, 1.5, 0.5],
    light: 'escuro',
  },
  {
    id: 'sustentacao',
    shape: 'system',
    params: { incident: 1 },
    yaw: 30,
    pitch: 22,
    box: RIGHT,
    boxSmall: TOP,
    light: 'escuro',
  },
  {
    id: 'mesa',
    shape: 'system',
    params: { incident: 1, heal: 1, build: 1 },
    yaw: 40,
    pitch: 27,
    box: RIGHT,
    boxSmall: TOP,
    light: 'claro',
  },
  {
    id: 'hexagonal',
    shape: 'hexagon',
    yaw: 47,
    pitch: 34,
    box: [0.71, 0.53, 0.52, 0.74],
    boxSmall: [0.5, 0.28, 0.9, 0.4],
    light: 'claro',
  },
  {
    id: 'kafka',
    shape: 'stream',
    params: { topic: 1 },
    yaw: 52,
    pitch: 38,
    box: [0.74, 0.53, 0.46, 0.74],
    boxSmall: [0.54, 0.28, 0.88, 0.4],
    light: 'escuro',
  },
  {
    id: 'kafka-msk',
    shape: 'stream',
    params: { topic: 1, migrate: 1 },
    yaw: 44,
    pitch: 31,
    box: [0.74, 0.64, 0.46, 0.54],
    boxSmall: [0.54, 0.36, 0.8, 0.32],
    light: 'escuro',
  },
  {
    id: 'nuvem',
    shape: 'cluster',
    yaw: 32,
    pitch: 34,
    box: [0.72, 0.53, 0.5, 0.74],
    boxSmall: [0.5, 0.28, 0.9, 0.4],
    light: 'escuro',
  },
  {
    id: 'esteira',
    shape: 'pipeline',
    yaw: 47,
    pitch: 34,
    box: [0.73, 0.54, 0.48, 0.76],
    boxSmall: TOP,
    light: 'escuro',
  },
  ...[0, 1, 2, 3, 4].map(
    (flow): Scene => ({
      id: flow === 0 ? 'arquitetura' : `fluxo-${flow}`,
      shape: 'services',
      params: { flow },
      yaw: 33 + flow * 1.5,
      pitch: 33,
      box: [0.7, 0.52, 0.56, 0.78],
      boxSmall: [0.5, 0.265, 0.95, 0.38],
      light: 'claro',
    }),
  ),
  {
    id: 'arquitetura-codigo',
    shape: 'services',
    params: { flow: 4 },
    yaw: 42,
    pitch: 28,
    box: [0.7, 0.52, 0.56, 0.78],
    boxSmall: [0.5, 0.265, 0.95, 0.38],
    light: 'claro',
  },
  {
    id: 'projetos',
    shape: 'layers',
    yaw: 66,
    pitch: 34,
    box: LEFT,
    boxSmall: TOP,
    opacity: 0,
    light: 'escuro',
  },
  {
    id: 'stack',
    shape: 'layers',
    yaw: 36,
    pitch: 25,
    box: LEFT,
    boxSmall: [0.5, 0.24, 0.72, 0.31],
    light: 'escuro',
  },
  {
    id: 'formacao',
    shape: 'glyph',
    yaw: -28,
    pitch: 18,
    box: [0.71, 0.5, 0.46, 0.6],
    boxSmall: [0.5, 0.28, 0.8, 0.36],
    light: 'escuro',
  },
  {
    id: 'contato',
    shape: 'stream',
    params: { wave: 1 },
    yaw: 42,
    pitch: 36,
    box: [0.78, 0.5, 0.64, 0.86],
    boxSmall: [0.54, 0.28, 1.1, 0.42],
    light: 'escuro',
  },
];

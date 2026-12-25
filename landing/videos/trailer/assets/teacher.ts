import { character } from 'townstorymaker';

type Placement = { at?: [number, number, number]; turn?: number };

export const teacher = (placement: Placement = {}) =>
  character({ name: 'teacher', shirt: '#5aa67c', pants: '#34495e', hair: '#a8552e', hairStyle: 'long', height: 1.7, ...placement });

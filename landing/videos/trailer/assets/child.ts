import { character } from 'townstorymaker';

type Placement = { at?: [number, number, number]; turn?: number };

export const child = (placement: Placement = {}) =>
  character({ name: 'child', shirt: '#e8915b', pants: '#4b6b57', hair: '#1f1a1a', hairStyle: 'curls', skin: '#8a5a3c', height: 1.25, ...placement });

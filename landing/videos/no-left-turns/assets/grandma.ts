import { character } from 'townstorymaker';

type Placement = { at?: [number, number, number]; turn?: number };

export const grandma = (placement: Placement = {}) =>
  character({ name: 'grandma', shirt: '#a88bc9', pants: '#6d5a86', hair: '#d9d9de', hairStyle: 'bun', glasses: '#22242a', height: 1.6, ...placement });

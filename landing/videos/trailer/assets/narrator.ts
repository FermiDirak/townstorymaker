import { character } from 'townstorymaker';

type Placement = { at?: [number, number, number]; turn?: number };

export const narrator = (placement: Placement = {}) =>
  character({ name: 'narrator', shirt: '#f2b632', pants: '#3f5f8a', hair: '#4a2f23', hairStyle: 'messy', height: 1.6, ...placement });

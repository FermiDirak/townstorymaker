import { character } from 'townstorymaker';

type Placement = { at?: [number, number, number]; turn?: number };
const look = { shirt: '#4d8fd6', pants: '#39404f', hair: '#4a2f23' } as const;

export const narrator = (placement: Placement = {}) => character({ name: 'narrator', ...look, hairStyle: 'short', ...placement });

/** Nine months of right turns later. */
export const tiredNarrator = (placement: Placement = {}) =>
  character({ name: 'tiredNarrator', ...look, hairStyle: 'long', beard: '#4a2f23', ...placement });

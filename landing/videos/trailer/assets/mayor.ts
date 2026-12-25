import { character } from 'townstorymaker';

type Placement = { at?: [number, number, number]; turn?: number };

const look = { shirt: '#2f5d4a', sleeves: '#2f5d4a', pants: '#2b2b33', shoes: '#1d1d22', hair: '#d9d9de', hairStyle: 'short', moustache: '#f4f4f4', height: 1.85 } as const;

export const mayor = (placement: Placement = {}) =>
  character({ name: 'mayor', ...look, hat: '#22222a', hatStyle: 'topHat', ...placement });

/** The Mayor without his hat: how he looked the night he left, and once he takes it off at the door. */
export const grandpa = (placement: Placement = {}) => character({ name: 'grandpa', ...look, ...placement });

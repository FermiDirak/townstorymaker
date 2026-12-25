import { character } from 'townstorymaker';

type Placement = { at?: [number, number, number]; turn?: number };

export const baker = (placement: Placement = {}) =>
  character({ name: 'baker', shirt: '#7fb7d6', pants: '#54483f', hair: '#2b1d16', beard: '#2b1d16', hairStyle: 'short', skin: '#b97a56', ...placement });

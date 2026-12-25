import Character, { type CharacterLook } from '@engine/Character';
import type { FaceName, PoseName } from '@shared/catalog';

interface Resident extends CharacterLook {
  says: string;
  pose: PoseName;
  face: FaceName;
}

export const residents = {
  narrator: {
    shirt: '#f2b632', pants: '#3f5f8a', hair: '#4a2f23', hairStyle: 'messy', height: 1.6,
    says: 'I wrote one sentence. Now there’s a town.', pose: 'shrug', face: 'smug',
  },
  mayor: {
    shirt: '#2f5d4a', pants: '#2b2b33', shoes: '#1d1d22', hair: '#d9d9de', moustache: '#f4f4f4', hat: '#22222a', hatStyle: 'topHat', height: 1.85,
    says: 'Clicking on the Mayor is illegal.', pose: 'crossArms', face: 'angry',
  },
  grandma: {
    shirt: '#a88bc9', pants: '#6d5a86', hair: '#d9d9de', hairStyle: 'bun', glasses: '#22242a', height: 1.6,
    says: 'I do my own stunts.', pose: 'handsUp', face: 'happy',
  },
  baker: {
    shirt: '#7fb7d6', pants: '#54483f', hair: '#2b1d16', beard: '#2b1d16', skin: '#b97a56',
    says: 'I’ve been standing since March.', pose: 'slump', face: 'crying',
  },
  teacher: {
    shirt: '#5aa67c', pants: '#34495e', hair: '#a8552e', hairStyle: 'long', height: 1.7,
    says: 'Don’t ask what’s on the left.', pose: 'think', face: 'worried',
  },
  child: {
    shirt: '#e8915b', pants: '#4b6b57', hair: '#1f1a1a', hairStyle: 'curls', skin: '#8a5a3c', height: 1.25,
    says: 'You get wet, and you say thank you.', pose: 'wave', face: 'happy',
  },
} satisfies Record<string, Resident>;

export type ResidentName = keyof typeof residents;

export function resident(name: ResidentName, at: [number, number, number] = [0, 0, 0], turn = 0): Character {
  return new Character({ ...residents[name], name, at, turn });
}

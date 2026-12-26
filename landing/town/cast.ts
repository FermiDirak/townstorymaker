import Character, { type CharacterLook } from '@engine/Character';
import type { FaceName, PoseName } from '@shared/catalog';
import { TorusGeometry, type Object3D } from 'three';
import { gather, paint, part, slab } from '../videos/trailer/building/parts';
import { wornTopHat } from '../videos/trailer/assets/topHat';
import faces from './faces';
import {
  bunHair, curlyHair, fullBeard, grandMoustache, longHair, sweptHair,
} from './hair';

interface Resident {
  look: CharacterLook;
  /** Made here, because the hair in the videos is Roblox's and can't be handed out with the page. */
  wears(): Object3D[];
  /** How far above the neck a speech bubble sits. */
  top: number;
  says: string;
  pose: PoseName;
  face: FaceName | (string & {});
}

const clothes = (shirt: string, pants: string) => ({ shirtImage: `/town/${shirt}.webp`, pantsImage: `/town/${pants}.webp` });

function glasses(): Object3D {
  const wire = paint('#3b2a2e', 0.35);
  return gather('glasses', [
    ...[-1, 1].map((side) => part(new TorusGeometry(0.062, 0.006, 10, 36), wire, [side * 0.066, 0.25, 0.209], [0, side * 0.24, 0])),
    ...[0.05, Math.PI - 0.95].map((start) => part(new TorusGeometry(0.212, 0.005, 8, 24, 0.9), wire, [0, 0.254, 0], [Math.PI / 2, 0, start])),
    slab([0.014, 0.008, 0.008], wire, [0, 0.256, 0.222]),
  ]);
}

export const residents = {
  narrator: {
    look: { skin: '#eab892', height: 1.6, ...clothes('hoodie', 'jeans') },
    wears: () => [sweptHair('#6b4129', { mess: 1 })],
    top: 0.62, says: 'I wrote one sentence. Now there’s a town.', pose: 'shrug', face: faces.scheming,
  },
  mayor: {
    look: { skin: '#e9b896', height: 1.85, faceImages: { neutral: faces.stern, angry: faces.furious }, ...clothes('coat', 'coatLegs') },
    wears: () => [sweptHair('#d3cec8', { hasHat: true }), grandMoustache('#fffaf0'), wornTopHat()],
    top: 1, says: 'Clicking on the Mayor is illegal.', pose: 'crossArms', face: 'angry',
  },
  grandma: {
    look: { skin: '#efc4a4', height: 1.6, ...clothes('cardigan', 'grandmaSkirt') },
    wears: () => [bunHair('#d8d3cd'), glasses()],
    top: 0.74, says: 'I do my own stunts.', pose: 'handsUp', face: faces.delighted,
  },
  baker: {
    look: { skin: '#a86f4c', ...clothes('apron', 'apronLegs') },
    wears: () => [sweptHair('#33211a'), fullBeard('#33211a')],
    top: 0.62, says: 'I’ve been standing since March.', pose: 'slump', face: faces.drained,
  },
  teacher: {
    look: { skin: '#f0c3a2', height: 1.7, ...clothes('jacket', 'slacks') },
    wears: () => [longHair('#7a3b22')],
    top: 0.62, says: 'Don’t ask what’s on the left.', pose: 'think', face: faces.sideEye,
  },
  child: {
    look: { skin: '#7d4e33', height: 1.25, ...clothes('dungarees', 'dungareeLegs') },
    wears: () => [curlyHair('#2a1b17')],
    top: 0.66, says: 'You get wet, and you say thank you.', pose: 'wave', face: faces.delighted,
  },
} satisfies Record<string, Resident>;

export type ResidentName = keyof typeof residents;

export function resident(name: ResidentName, at: [number, number, number] = [0, 0, 0], turn = 0): Character {
  const { look, wears } = residents[name];
  const person = new Character({ style: 'classic', ...look, name, at, turn });
  person.head.add(...wears());
  return person;
}

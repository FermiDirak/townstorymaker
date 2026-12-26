import { TorusGeometry } from 'three';
import { character } from 'townstorymaker';
import { gather, paint, part, slab } from '../building/parts';
import hairShape from 'sharedAssets/hair/topKnot.obj';
import hairImage from 'sharedAssets/hair/topKnot.png';
import shirtImage from 'sharedAssets/shirts/cardiganGreen.png';
import pantsImage from 'sharedAssets/pants/grandmaSkirt.png';

type Placement = { at?: [number, number, number]; turn?: number };

function glasses() {
  const wire = paint('#3b2a2e', 0.35);
  return gather('glasses', [
    ...[-1, 1].map((side) => part(new TorusGeometry(0.062, 0.006, 10, 36), wire, [side * 0.066, 0.25, 0.209], [0, side * 0.24, 0])),
    ...[0.05, Math.PI - 0.95].map((start) => part(new TorusGeometry(0.212, 0.005, 8, 24, 0.9), wire, [0, 0.254, 0], [Math.PI / 2, 0, start])),
    slab([0.014, 0.008, 0.008], wire, [0, 0.256, 0.222]),
  ]);
}

export function alvarez(placement: Placement = {}) {
  const person = character({
    name: 'Mrs. Alvarez', style: 'classic', skin: '#efc4a4', height: 1.65,
    shirtImage, pantsImage,
    wears: [{ shape: hairShape, image: hairImage }],
    ...placement,
  });
  person.head.add(glasses());
  return person;
}

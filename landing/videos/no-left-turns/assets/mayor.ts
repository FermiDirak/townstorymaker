import { character } from 'townstorymaker';
import hairShape from 'sharedAssets/hair/sidePart.obj';
import hairImage from 'sharedAssets/hair/sidePartGrey.png';
import moustacheShape from 'sharedAssets/accessories/moustache.obj';
import moustacheImage from 'sharedAssets/accessories/moustache.png';
import shirtImage from 'sharedAssets/shirts/coat.png';
import pantsImage from 'sharedAssets/pants/slacksCoat.png';
import { topHat } from '../assets/topHat';
import neutral from 'sharedAssets/faces/unimpressed.png';
import angry from 'sharedAssets/faces/grumpy.png';

type Placement = { at?: [number, number, number]; turn?: number };

const look = {
  style: 'classic', skin: '#e9b896', height: 1.85, shirtImage, pantsImage,
  faceImages: { neutral, angry },
  wears: [
    { shape: hairShape, image: hairImage },
    { shape: moustacheShape, image: moustacheImage },
  ],
} as const;

export function mayor(placement: Placement = {}) {
  const person = character({ name: 'mayor', ...look, wears: [...look.wears], ...placement });
  const hat = topHat();
  hat.position.set(0, 0.79, -0.075);
  hat.rotation.x = -0.16;
  hat.scale.set(1.12, 1.1, 1.26);
  person.head.add(hat);
  return person;
}

/** The Mayor without his hat: how he looked the night he left, and once he takes it off at the door. */
export const grandpa = (placement: Placement = {}) =>
  character({ name: 'grandpa', ...look, wears: [...look.wears], ...placement });

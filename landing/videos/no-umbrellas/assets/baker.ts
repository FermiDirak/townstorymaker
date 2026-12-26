import { character } from 'townstorymaker';
import hairShape from 'sharedAssets/hair/sidePart.obj';
import hairImage from 'sharedAssets/hair/sidePartDark.png';
import beardShape from 'sharedAssets/accessories/beard.obj';
import beardImage from 'sharedAssets/accessories/beard.png';
import shirtImage from 'sharedAssets/shirts/apron.png';
import pantsImage from 'sharedAssets/pants/apronLegs.png';

type Placement = { at?: [number, number, number]; turn?: number };

export const baker = (placement: Placement = {}) => character({
  name: 'baker', style: 'classic', skin: '#a86f4c',
  shirtImage, pantsImage,
  wears: [{ shape: hairShape, image: hairImage }, { shape: beardShape, image: beardImage, color: '#6b4a3a' }],
  ...placement,
});

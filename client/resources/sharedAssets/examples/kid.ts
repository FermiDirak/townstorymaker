import { character } from 'townstorymaker';
import hairShape from 'sharedAssets/hair/curlyAfro.obj';
import hairImage from 'sharedAssets/hair/curlyAfro.png';
import shirtImage from 'sharedAssets/shirts/dungarees.png';
import pantsImage from 'sharedAssets/pants/dungareeLegs.png';

type Placement = { at?: [number, number, number]; turn?: number };

export const kid = (placement: Placement = {}) => character({
  name: 'kid', skin: '#7d4e33', height: 1.25,
  shirtImage, pantsImage, wears: [{ shape: hairShape, image: hairImage }], ...placement,
});

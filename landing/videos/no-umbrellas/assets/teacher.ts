import { character } from 'townstorymaker';
import hairShape from 'sharedAssets/hair/straightBangs.obj';
import hairImage from 'sharedAssets/hair/straightBangs.png';
import shirtImage from 'sharedAssets/shirts/denimJacket.png';
import pantsImage from 'sharedAssets/pants/slacks.png';

type Placement = { at?: [number, number, number]; turn?: number };

export const teacher = (placement: Placement = {}) => character({
  name: 'teacher', style: 'classic', skin: '#f0c3a2', height: 1.7,
  shirtImage, pantsImage, wears: [{ shape: hairShape, image: hairImage }], ...placement,
});

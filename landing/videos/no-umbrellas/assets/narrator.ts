import { character } from 'townstorymaker';
import hairShape from 'sharedAssets/hair/shortSleek.obj';
import hairImage from 'sharedAssets/hair/shortSleek.png';
import shirtImage from 'sharedAssets/shirts/hoodie.png';
import pantsImage from 'sharedAssets/pants/jeans.png';

type Placement = { at?: [number, number, number]; turn?: number };

export const narrator = (placement: Placement = {}) => character({
  name: 'narrator', style: 'classic', skin: '#eab892', height: 1.45,
  shirtImage, pantsImage, wears: [{ shape: hairShape, image: hairImage }], ...placement,
});

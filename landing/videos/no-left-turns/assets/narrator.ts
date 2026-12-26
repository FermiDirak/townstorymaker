import { character } from 'townstorymaker';
import hairShape from 'sharedAssets/hair/shortSleek.obj';
import hairImage from 'sharedAssets/hair/shortSleek.png';
import longHairShape from 'sharedAssets/hair/straightBangs.obj';
import longHairImage from 'sharedAssets/hair/straightBangs.png';
import beardShape from 'sharedAssets/accessories/beard.obj';
import beardImage from 'sharedAssets/accessories/beard.png';
import shirtImage from 'sharedAssets/shirts/hoodieBlue.png';
import pantsImage from 'sharedAssets/pants/jeans.png';

type Placement = { at?: [number, number, number]; turn?: number };
const look = { style: 'classic', skin: '#eab892', shirtImage, pantsImage } as const;

export const narrator = (placement: Placement = {}) =>
  character({ name: 'narrator', ...look, wears: [{ shape: hairShape, image: hairImage }], ...placement });

/** Nine months of right turns later. */
export const tiredNarrator = (placement: Placement = {}) => character({
  name: 'tiredNarrator', ...look,
  wears: [{ shape: longHairShape, image: longHairImage }, { shape: beardShape, image: beardImage, color: '#a5694a' }],
  ...placement,
});

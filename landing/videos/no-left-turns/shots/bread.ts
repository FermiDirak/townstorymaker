import { defineShot } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { bread } from '../assets/bread';
import { narrator } from '../assets/narrator';
import innocent from 'sharedAssets/faces/innocent.png';
import overjoyed from 'sharedAssets/faces/overjoyed.png';

export default defineShot(({ scene, camera, cue, duration, mood }) => {
  const me = narrator({ at: [-0.9, 0, 0.6] });
  const loaf = bread();
  addSunnyStreet({ scene, mood });
  scene.add(me, loaf);
  me.walkTo([0.9, 0, 0.6], { start: 0, end: duration }).carry(loaf, { hand: 'right' }).face(overjoyed).face(innocent, { at: cue('march') });
  camera.frame(me, { size: 'full', angle: 25 }).still();
});

import { defineShot, street } from 'townstorymaker';
import { bread } from '../assets/bread';
import { narrator } from '../assets/narrator';

export default defineShot(({ scene, camera, cue, duration }) => {
  const me = narrator({ at: [-0.9, 0, 0.6] });
  const loaf = bread();
  scene.add(street(), me, loaf);
  me.walkTo([0.9, 0, 0.6], { start: 0, end: duration }).carry(loaf, { hand: 'right' }).face('happy').face('neutral', { at: cue('march') });
  camera.frame(me, { size: 'full', angle: 25 }).still();
});

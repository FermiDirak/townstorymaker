import { defineShot, street } from 'townstorymaker';
import { mark } from '../assets/mark';
import { narrator } from '../assets/narrator';

export default defineShot(({ scene, camera, cue }) => {
  const me = narrator();
  scene.add(street(), me);
  me.face('neutral').lookTo(mark(-4, 1.5, 2.5), { at: cue('my') }).face('sad', { at: cue('house') });
  camera.frame(me, { size: 'close' }).pushIn(0.12);
});

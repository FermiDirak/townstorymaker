import { chair, defineShot } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { narrator } from '../assets/narrator';
export default defineShot(({ scene, camera, cue, sound, mood }) => {
  const seat = chair(); const me = narrator();
  me.position.set(0, 0, 0.7);
  addSunnyStreet({ scene, mood });
  scene.add(seat, me);
  me.sitOn(seat, { at: cue('except') + 0.1 }).face('smug', { at: cue('me') });
  sound('thud', { at: 0.3 });
  camera.frame(me, { size: 'full' }).pushIn(0.2);
});

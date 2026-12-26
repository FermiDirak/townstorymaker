import { defineShot } from 'townstorymaker';
import { parlour } from '../assets/parlour';
import { alvarez } from '../assets/alvarez';
export default defineShot(({ scene, camera, cue, mood }) => {
  mood('cozy');
  const a = alvarez(); scene.add(parlour(), a);
  a.face('happy').talk({ end: cue('knees', 'end') }).pose('think', { at: cue('knees') });
  camera.frame(a, { size: 'close' });
});

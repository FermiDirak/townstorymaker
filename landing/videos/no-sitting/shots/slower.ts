import { chair, defineShot } from 'townstorymaker';
import { parlour } from '../assets/parlour';
import { alvarez } from '../assets/alvarez';
import { heldPage } from '../assets/heldPage';
import { narrator } from '../assets/narrator';
import traumatized from 'sharedAssets/faces/traumatized.webp';
export default defineShot(({ scene, camera, cue, mood }) => {
  mood('cozy');
  const seat = chair({ at: [-0.7, 0, 0], turn: 30 }); const me = narrator(); const a = alvarez(); const note = heldPage('KNEE\nNOTE');
  a.position.set(0.7, 0, 0); a.rotation.y = -0.6;
  scene.add(parlour(), seat, me, a);
  me.sitOn(seat).face(traumatized).lookTo(a);
  a.lookTo(me).face('hopeful').talk({ start: cue('slower'), end: cue('slower', 'end') }).pose('present', { at: cue('said') }).carry(note, { hand: 'left' });
  camera.place([0, 1.5, 7.6], [0, 1.1, 0], { fov: 32 }).pushIn(0.1);
});

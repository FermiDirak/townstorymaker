import { defineShot, sign } from 'townstorymaker';
import { parlour } from '../assets/parlour';
import { tiredNarrator } from '../assets/narrator';
import overjoyed from 'sharedAssets/faces/overjoyed.png';
import traumatized from 'sharedAssets/faces/traumatized.webp';

export default defineShot(({ scene, camera, cue, mood, sound }) => {
  mood('cozy');
  const me = tiredNarrator({ at: [0.75, 0, 0.2], turn: -15 });
  scene.add(parlour(), sign({ text: 'WE MOVED', at: [-0.5, 0, -0.8] }), me);
  me.face(overjoyed).face(traumatized, { at: cue('moved') }).pose('slump', { at: cue('moved', 'end') });
  sound('thud', { at: cue('moved'), volume: 0.4 });
  camera.place([0, 1.6, 9.4], [0, 1.2, 0], { fov: 32 }).pushIn(0.15);
});

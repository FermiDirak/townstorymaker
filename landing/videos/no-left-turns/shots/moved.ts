import { defineShot, room, sign } from 'townstorymaker';
import { tiredNarrator } from '../assets/narrator';

export default defineShot(({ scene, camera, cue, mood, sound }) => {
  mood('indoor');
  const me = tiredNarrator({ at: [0.8, 0, 0.5], turn: -15 });
  scene.add(room(), sign({ text: 'WE MOVED', at: [-0.4, 0, -0.8] }), me);
  me.face('hopeful').face('shocked', { at: cue('moved') }).pose('slump', { at: cue('moved', 'end') });
  sound('thud', { at: cue('moved'), volume: 0.4 });
  camera.place([0, 1.6, 8.6], [0, 1.2, 0], { fov: 32 }).pushIn(0.15);
});

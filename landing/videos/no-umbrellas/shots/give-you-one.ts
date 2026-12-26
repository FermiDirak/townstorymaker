import { defineShot } from 'townstorymaker';
import { grandma } from '../assets/grandma';
import { bedroom } from '../assets/bedroom';

export default defineShot(({ scene, camera, cue, mood }) => {
  mood('cozy');
  const { group } = bedroom();
  const gran = grandma({ at: [-0.4, 0, 0.2], turn: 20 });
  scene.add(group, gran);
  gran.face('worried').face('shocked', { at: cue('else') }).face('crying', { at: cue('one', 'end') + 0.1 });
  camera.frame(gran, { size: 'close' }).pushIn(0.25);
});

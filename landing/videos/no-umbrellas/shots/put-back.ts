import { defineShot } from 'townstorymaker';
import { grandma } from '../assets/grandma';
import { bedroom } from '../assets/bedroom';

export default defineShot(({ scene, camera, cue, mood }) => {
  mood('cozy');
  const { group } = bedroom();
  const gran = grandma({ at: [-0.6, 0, 0.2], turn: 25 });
  scene.add(group, gran);
  gran.face('shocked').talk({ start: cue('Put'), end: cue('back', 'end') });
  gran.pose('point', { at: cue('that') }).face('worried', { at: cue('whispered') });
  camera.frame(gran, { size: 'medium' }).pushIn(0.12);
});

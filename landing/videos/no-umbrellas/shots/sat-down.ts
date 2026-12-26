import { defineShot } from 'townstorymaker';
import { grandma } from '../assets/grandma';
import { bedroom } from '../assets/bedroom';
import { mark } from '../assets/mark';

export default defineShot(({ scene, camera, cue, mood, sound }) => {
  mood('cozy');
  const { group, seat } = bedroom();
  const gran = grandma({ at: [-1.1, 0, 0.1] });
  scene.add(group, gran);
  gran.face('worried').sitOn(seat, { at: cue('sat') }).face('sad', { at: cue('bed') });
  gran.lookTo(mark(-1.1, 0, 1.5), { at: cue('bed') });
  sound('thud', { at: cue('down'), volume: 0.25 });
  camera.frame(gran, { size: 'full', angle: 25 }).pushIn(0.1);
});

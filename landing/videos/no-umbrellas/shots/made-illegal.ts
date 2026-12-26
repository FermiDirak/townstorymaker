import { defineShot } from 'townstorymaker';
import { grandpa } from '../assets/mayor';
import { rain } from '../assets/rain';
import { topHat } from '../assets/topHat';
import { entry } from '../assets/entry';

export default defineShot(({ scene, camera, cue, mood, onFrame, random }) => {
  mood('cozy');
  const { group, door } = entry();
  const drops = rain({ random, count: 200, width: 5, depth: 3, at: [0, 0, -2.2] });
  const him = grandpa({ at: [0, 0, 0.3], turn: -20 });
  const hat = topHat();
  door.hinge.rotation.y = -1.9;
  onFrame(drops.fall);
  scene.add(group, drops.group, him, hat);
  him.carry(hat, { hand: 'both' }).pose('hold').face('sad').talk({ start: cue('I'), end: cue('illegal', 'end') });
  him.face('worried', { at: cue('illegal') });
  camera.frame(him, { size: 'medium' }).pushIn(0.1);
});

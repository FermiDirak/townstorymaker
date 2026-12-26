import { defineShot } from 'townstorymaker';
import { mayor } from '../assets/mayor';
import { rain } from '../assets/rain';
import { entry } from '../assets/entry';
import { mark } from '../assets/mark';

export default defineShot(({ scene, camera, cue, mood, onFrame, random }) => {
  mood('cozy');
  const { group, door } = entry();
  const drops = rain({ random, count: 200, width: 5, depth: 3, at: [0, 0, -2.2] });
  const boss = mayor({ at: [0, 0, 0.3] });
  door.hinge.rotation.y = -1.9;
  onFrame(drops.fall);
  scene.add(group, drops.group, boss);
  boss.face('neutral').lookTo(mark(1.5, 0.6, 2.2), { at: cue('looked') }).face('shocked', { at: cue('umbrella') });
  boss.lookTo(mark(-1.6, 1.5, 2.5), { at: cue('looked#2') }).face('sad', { at: cue('Grandma') });
  camera.frame(boss, { size: 'close' }).pushIn(0.15);
});

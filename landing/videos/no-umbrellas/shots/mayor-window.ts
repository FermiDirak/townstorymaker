import { defineShot } from 'townstorymaker';
import { mark } from '../assets/mark';
import { mayor } from '../assets/mayor';
import { mayorWindow } from '../assets/mayorWindow';
import { rain } from '../assets/rain';

export default defineShot(({ scene, camera, cue, mood, onFrame, random }) => {
  mood('rainy');
  const drops = rain({ random, count: 240, depth: 3, at: [0, 0, 1.8], hasSplashes: false });
  onFrame(drops.fall);
  const boss = mayor({ at: [0, 0.62, -0.6] });
  scene.add(drops.group, boss, mayorWindow());
  boss.face('neutral').lookTo(mark(-3, 0, 4)).lookTo(mark(3, 0, 4), { at: cue('every') }).face('angry', { at: cue('rains') });
  camera.place([0.5, 1.2, 7], [0, 1.65, 0], { fov: 32 }).pushIn(0.25);
});

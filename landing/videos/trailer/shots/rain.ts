import { defineShot } from 'townstorymaker';
import { agent } from '../assets/agent';
import { mayor } from '../assets/mayor';
import { mark } from '../assets/mark';
import { addRainyStreet } from '../assets/rainyStreet';
import fedUp from 'sharedAssets/faces/fedUp.webp';

export default defineShot(({ scene, camera, cue, onFrame, random, mood }) => {
  addRainyStreet({ scene, random, onFrame, mood });
  const boss = mayor({ at: [0.5, 0, 0] });
  const robot = agent({ at: [-1.2, 0, 0.5], turn: 25 });
  scene.add(boss, robot);
  boss.lookTo(mark(0.5, 6, 4), { at: cue('even') }).face(fedUp, { at: cue('rain') }).pose('shrug', { at: cue('rain') });
  camera.place([0, 1.6, 6.4], [0, 1.15, 0], { fov: 32 }).pullOut(0.12);
});

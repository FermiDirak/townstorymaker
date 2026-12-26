import { defineShot } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { mayor } from '../assets/mayor';
import { noLeftSign } from '../assets/noLeftSign';

export default defineShot(({ scene, camera, cue, sound, mood }) => {
  const boss = mayor({ at: [0.75, 0, 0.2], turn: -15 });
  addSunnyStreet({ scene, mood });
  scene.add(noLeftSign({ at: [-0.5, 0, 0.3] }), boss);
  boss.pose('present', { at: cue('town') }).pose('crossArms', { at: cue('illegal') }).face('angry', { at: cue('illegal') });
  sound('thud', { at: cue('illegal'), volume: 0.4 });
  camera.place([0, 1.7, 10.2], [0, 1.2, 0], { fov: 32 }).pushIn(0.15);
});

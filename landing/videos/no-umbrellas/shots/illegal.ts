import { defineShot } from 'townstorymaker';
import { baker } from '../assets/baker';
import { mark } from '../assets/mark';
import { banSign } from '../assets/banSign';
import { addRainyStreet } from '../assets/rainyStreet';
import fedUp from 'sharedAssets/faces/fedUp.webp';

export default defineShot(({ scene, camera, cue, mood, onFrame, random, sound }) => {
  addRainyStreet({ scene, random, onFrame, mood });
  const post = banSign({ at: [-0.55, 0, 0.3] });
  const man = baker({ at: [0.75, 0, 0.2], turn: -20 });
  scene.add(post, man);
  man.lookTo(mark(-0.55, 2.1, 1.2));
  man.face(fedUp, { at: cue('illegal') });
  man.lookTo(null, { at: cue('illegal') }).pose('crossArms', { at: cue('illegal') });
  sound('thud', { at: cue('illegal'), volume: 0.4 });
  camera.place([0, 1.7, 8.6], [0, 1.15, 0], { fov: 32 }).pushIn(0.15);
});

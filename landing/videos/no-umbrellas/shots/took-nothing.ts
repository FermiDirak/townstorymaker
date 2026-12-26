import { defineShot } from 'townstorymaker';
import { grandpa } from '../assets/mayor';
import { addRainyStreet } from '../assets/rainyStreet';

export default defineShot(({ scene, camera, cue, mood, onFrame, random }) => {
  addRainyStreet({ scene, random, onFrame, mood, isNight: true });
  const him = grandpa({ at: [0, 0, 0], turn: 180 });
  scene.add(him);
  him.pose('shrug', { at: cue('nothing') });
  camera.frame(him, { size: 'medium' }).pullOut(0.15);
});

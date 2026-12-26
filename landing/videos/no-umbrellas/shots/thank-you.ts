import { defineShot } from 'townstorymaker';
import { child } from '../assets/child';
import { addRainyStreet } from '../assets/rainyStreet';
import innocent from 'sharedAssets/faces/innocent.png';
import overjoyed from 'sharedAssets/faces/overjoyed.png';

export default defineShot(({ scene, camera, cue, mood, onFrame, random, sound }) => {
  addRainyStreet({ scene, random, onFrame, mood });
  const kid = child();
  scene.add(kid);
  kid.face(innocent).face(overjoyed, { at: cue('thank') }).pose('handsUp', { at: cue('thank') });
  kid.talk({ start: cue('thank'), end: cue('you', 'end') });
  sound('ding', { at: cue('thank'), volume: 0.4 });
  camera.frame(kid, { size: 'medium' }).pushIn(0.1);
});

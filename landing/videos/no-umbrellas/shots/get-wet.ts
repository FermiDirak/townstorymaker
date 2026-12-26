import { defineShot } from 'townstorymaker';
import { baker } from '../assets/baker';
import { child } from '../assets/child';
import { teacher } from '../assets/teacher';
import { addRainyStreet } from '../assets/rainyStreet';
import fedUp from 'sharedAssets/faces/fedUp.webp';
import puzzled from 'sharedAssets/faces/puzzled.webp';

export default defineShot(({ scene, camera, cue, mood, onFrame, random }) => {
  addRainyStreet({ scene, random, onFrame, mood });
  const people = [baker({ at: [-0.62, 0, -0.3] }), child({ at: [0, 0, 0.6] }), teacher({ at: [0.62, 0, -0.3] })];
  scene.add(...people);
  people.forEach((person, index) => person.face(index === 1 ? puzzled : 'neutral').pose('slump', { at: cue('wet') }).face(fedUp, { at: cue('wet') }));
  camera.frame(people, { size: 'full' });
});

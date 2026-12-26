import { defineShot } from 'townstorymaker';
import { narrator } from '../assets/narrator';
import { baker } from '../assets/baker';
import { child } from '../assets/child';
import { teacher } from '../assets/teacher';
import { addRainyStreet } from '../assets/rainyStreet';
import { mark } from '../assets/mark';
import crossEyed from 'sharedAssets/faces/crossEyed.webp';
import innocent from 'sharedAssets/faces/innocent.png';
import puzzled from 'sharedAssets/faces/puzzled.webp';
import traumatized from 'sharedAssets/faces/traumatized.webp';

export default defineShot(({ scene, camera, duration, mood, onFrame, random, sound }) => {
  addRainyStreet({ scene, random, onFrame, mood });
  const people = [baker({ at: [-0.75, 0, -0.6] }), teacher({ at: [0.55, 0, -0.8] }), child({ at: [-0.45, 0, 0.7] }), narrator({ at: [0.65, 0, 0.6] })];
  scene.add(...people);
  const faces = [traumatized, puzzled, innocent, crossEyed];
  people.forEach((person, index) => {
    const at = 0.1 + (index * (duration - 0.3)) / people.length;
    person.lookTo(mark(0, 6, 5)).face('neutral').face(faces[index], { at }).jump({ at, height: 0.25 });
    sound('pop', { at, volume: 0.4 });
  });
  camera.frame(people, { size: 'full', height: 38 }).still();
});

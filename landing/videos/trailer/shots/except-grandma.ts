import { defineShot, street } from 'townstorymaker';
import { grandma } from '../assets/grandma';

export default defineShot(({ scene, camera, cue }) => {
  const gran = grandma();
  scene.add(street(), gran);
  gran.face('neutral').pose('crossArms', { at: cue('grandma') }).face('smug', { at: cue('grandma', 'end') });
  camera.place([0, 1.5, 3.4], [0, 1.3, 0], { fov: 32 }).pushIn(0.12);
});

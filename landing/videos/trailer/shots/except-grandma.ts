import { defineShot } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { grandma } from '../assets/grandma';
import fedUp from 'sharedAssets/faces/fedUp.webp';

export default defineShot(({ scene, camera, cue, mood }) => {
  const gran = grandma();
  addSunnyStreet({ scene, mood });
  scene.add(gran);
  gran.face(fedUp).pose('crossArms', { at: cue('grandma') }).face('smug', { at: cue('grandma', 'end') });
  camera.place([0, 1.5, 3.4], [0, 1.3, 0], { fov: 32 }).pushIn(0.12);
});

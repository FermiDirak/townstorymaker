import { defineShot } from 'townstorymaker';
import { mayor } from '../assets/mayor';
import { addRainyStreet } from '../assets/rainyStreet';

export default defineShot(({ scene, camera, onFrame, random, mood }) => {
  addRainyStreet({ scene, random, onFrame, mood });
  const boss = mayor();
  scene.add(boss);
  boss.face('worried');
  camera.place([0, 1.75, 3.1], [0, 1.5, 0], { fov: 32 }).pushIn(0.3);
});

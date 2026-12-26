import { defineShot } from 'townstorymaker';
import { mayor } from '../assets/mayor';
import { finishStage, theatre } from '../assets/theatre';
import overjoyed from 'sharedAssets/faces/overjoyed.png';
import traumatized from 'sharedAssets/faces/traumatized.webp';

export default defineShot(({ scene, camera, cue, mood, onFrame, sound }) => {
  mood('spotlight');
  const boss = mayor();
  finishStage(scene);
  scene.add(theatre(), boss);
  const land = cue('mayor');
  const floor = boss.position.y;
  onFrame((time) => { boss.position.y = floor + Math.max(0, land - time) ** 2 * 26; });
  boss.face(traumatized).face(overjoyed, { at: land + 0.2 }).pose('handsUp').pose('present', { at: land + 0.2 });
  sound('thud', { at: land, volume: 0.6 });
  camera.place([0, 1.8, 6.6], [0, 1.35, 0], { fov: 32 }).pushIn(0.1).shake({ at: land, amount: 0.05 });
});

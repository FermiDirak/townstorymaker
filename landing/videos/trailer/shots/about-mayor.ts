import { defineShot } from 'townstorymaker';
import { parlour } from '../assets/parlour';
import { heldPage } from '../assets/heldPage';
import { mayor } from '../assets/mayor';
import { narrator } from '../assets/narrator';
import traumatized from 'sharedAssets/faces/traumatized.webp';

export default defineShot(({ scene, camera, cue, mood }) => {
  mood('cozy');
  const me = narrator({ at: [-1.1, 0, 0.1], turn: 25 });
  const boss = mayor({ at: [0.9, 0, 0], turn: -15 });
  const page = heldPage('THE\nMAYOR');
  scene.add(parlour(), me, boss, page);
  boss.carry(page, { hand: 'left' }).face('neutral').face(traumatized, { at: cue('mayor') });
  me.lookTo(boss).pose('present', { at: cue('one') }).face('happy', { at: cue('one') });
  camera.place([0, 1.5, 5.4], [0, 1.15, 0], { fov: 32 }).pushIn(0.12);
});

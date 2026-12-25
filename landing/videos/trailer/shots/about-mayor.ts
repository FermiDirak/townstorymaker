import { defineShot, paper, room } from 'townstorymaker';
import { mayor } from '../assets/mayor';
import { narrator } from '../assets/narrator';

export default defineShot(({ scene, camera, cue, mood }) => {
  mood('indoor');
  const me = narrator({ at: [-1.1, 0, 0.1], turn: 25 });
  const boss = mayor({ at: [0.9, 0, 0], turn: -15 });
  const page = paper({ text: 'THE\nMAYOR' });
  scene.add(room(), me, boss, page);
  boss.carry(page, { hand: 'left' }).face('neutral').face('shocked', { at: cue('mayor') });
  me.lookTo(boss).pose('present', { at: cue('one') }).face('happy', { at: cue('one') });
  camera.place([0, 1.5, 5.4], [0, 1.15, 0], { fov: 32 }).pushIn(0.12);
});

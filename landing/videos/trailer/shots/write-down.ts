import { defineShot } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { heldPage } from '../assets/heldPage';
import { narrator } from '../assets/narrator';

export default defineShot(({ scene, camera, cue, sound, mood }) => {
  const me = narrator({ at: [0.4, 0, 0] });
  const page = heldPage('MY\nIDEA');
  addSunnyStreet({ scene, mood });
  scene.add(me, page);
  me.carry(page, { hand: 'right' }).face('neutral').face('smug', { at: cue('down') });
  sound('pop', { at: cue('write'), volume: 0.4 });
  camera.place([0, 1.35, 4], [0.05, 1.05, 0], { fov: 32 }).pushIn(0.12);
});

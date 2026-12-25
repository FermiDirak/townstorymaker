import { defineShot, door, house, street } from 'townstorymaker';
import { bread } from '../assets/bread';
import { tiredNarrator } from '../assets/narrator';

export default defineShot(({ scene, camera, cue, sound }) => {
  const me = tiredNarrator({ at: [0, 0, 0.8] });
  const loaf = bread({ color: '#7f9a5a' });
  scene.add(street(), house({ at: [0, 0, -2.4], color: '#e9c46a' }), door({ at: [0, 0, -0.75] }), me, loaf);
  me.carry(loaf, { hand: 'both' }).face('sleepy').face('hopeful', { at: cue('finally') }).jump({ at: cue('home'), height: 0.15 });
  sound('ding', { at: cue('home'), volume: 0.4 });
  camera.frame(me, { size: 'medium' }).pushIn(0.12);
});

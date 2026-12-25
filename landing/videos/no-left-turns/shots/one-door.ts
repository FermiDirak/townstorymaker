import { defineShot, house, street } from 'townstorymaker';
import { child } from '../assets/child';
import { grandma } from '../assets/grandma';
import { tiredNarrator } from '../assets/narrator';

export default defineShot(({ scene, camera, cue, sound }) => {
  const me = tiredNarrator({ at: [1.15, 0, 1] });
  const family = [grandma({ at: [-1.35, 0, 0.7] }), child({ at: [-0.55, 0, 0.9] })];
  scene.add(street(), house({ at: [-2, 0, -2.4], color: '#7fb7be', roof: '#3f6f78' }), house({ at: [2, 0, -2.4], color: '#e9c46a' }), me, ...family);
  family.forEach((person) => person.face('happy').pose('wave', { at: cue('door') }));
  me.face('neutral').lookTo(family[1].head, { at: cue('left') }).face('crying', { at: cue('left', 'end') + 0.5 });
  sound('boing', { at: cue('left', 'end') + 0.5, volume: 0.3 });
  camera.place([-0.05, 2, 14], [0, 1.4, 0], { fov: 32 }).pushIn(0.12);
});

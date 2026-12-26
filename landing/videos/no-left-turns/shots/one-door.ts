import { defineShot } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { child } from '../assets/child';
import { grandma } from '../assets/grandma';
import { townhouse } from '../assets/townhouse';
import { tiredNarrator } from '../assets/narrator';
import fedUp from 'sharedAssets/faces/fedUp.webp';
import overjoyed from 'sharedAssets/faces/overjoyed.png';

export default defineShot(({ scene, camera, cue, sound, mood }) => {
  const me = tiredNarrator({ at: [1.15, 0, 1] });
  const family = [grandma({ at: [-1.35, 0, 0.7] }), child({ at: [-0.55, 0, 0.9] })];
  addSunnyStreet({ scene, mood });
  scene.add(townhouse({ wall: '#8fb5ad', roof: '#7a4c52', door: '#a8583f', at: [-1.62, 0, -1.6] }), townhouse({ wall: '#eec98f', roof: '#51688a', door: '#3f7382', at: [1.62, 0, -1.6] }), me, ...family);
  family.forEach((person) => person.face(overjoyed).pose('wave', { at: cue('door') }));
  me.face('neutral').lookTo(family[1].head, { at: cue('left') }).face(fedUp, { at: cue('left', 'end') + 0.5 });
  sound('boing', { at: cue('left', 'end') + 0.5, volume: 0.3 });
  camera.place([-0.05, 2, 14], [0, 1.4, 0], { fov: 32 }).pushIn(0.12);
});

import { defineShot } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { bread } from '../assets/bread';
import { townhouse } from '../assets/townhouse';
import { tiredNarrator } from '../assets/narrator';
import fedUp from 'sharedAssets/faces/fedUp.webp';
import overjoyed from 'sharedAssets/faces/overjoyed.png';

export default defineShot(({ scene, camera, cue, sound, mood }) => {
  const me = tiredNarrator({ at: [0, 0, 0.8] });
  const loaf = bread({ color: '#7f9a5a' });
  addSunnyStreet({ scene, mood });
  scene.add(townhouse({ wall: '#eec98f', roof: '#51688a', door: '#3f7382', at: [-0.65, 0, -0.9] }), me, loaf);
  me.carry(loaf, { hand: 'both' }).face(fedUp).face(overjoyed, { at: cue('finally') }).jump({ at: cue('home'), height: 0.15 });
  sound('ding', { at: cue('home'), volume: 0.4 });
  camera.frame(me, { size: 'medium' }).pushIn(0.12);
});

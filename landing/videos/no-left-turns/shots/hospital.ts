import { defineShot, sign } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { baker } from '../assets/baker';
import { mark } from '../assets/mark';
import traumatized from 'sharedAssets/faces/traumatized.webp';

export default defineShot(({ scene, camera, cue, sound, mood }) => {
  const man = baker({ at: [0.75, 0, 0.3] });
  addSunnyStreet({ scene, mood });
  scene.add(sign({ text: '< HOSPITAL', color: '#d8352c', at: [-0.45, 0, -0.5] }), man);
  man.lookTo(mark(-5, 1.6, 2)).face('worried').pose('slump', { at: cue('hospital') }).face(traumatized, { at: cue('hospital') });
  sound('boing', { at: cue('hospital'), volume: 0.35 });
  camera.place([0, 1.6, 9.6], [0, 1.2, 0], { fov: 32 }).pushIn(0.12);
});

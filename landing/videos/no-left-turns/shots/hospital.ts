import { defineShot, sign, street } from 'townstorymaker';
import { baker } from '../assets/baker';
import { mark } from '../assets/mark';

export default defineShot(({ scene, camera, cue, sound }) => {
  const man = baker({ at: [0.85, 0, 0.5] });
  scene.add(street(), sign({ text: '< HOSPITAL', color: '#d8352c', at: [-0.35, 0, -0.5] }), man);
  man.lookTo(mark(-5, 1.6, 2)).face('worried').pose('slump', { at: cue('hospital') }).face('crying', { at: cue('hospital') });
  sound('boing', { at: cue('hospital'), volume: 0.35 });
  camera.place([0, 1.6, 8.6], [0, 1.2, 0], { fov: 32 }).pushIn(0.12);
});

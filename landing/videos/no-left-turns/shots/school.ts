import { defineShot, sign } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { child } from '../assets/child';
import { mark } from '../assets/mark';
import innocent from 'sharedAssets/faces/innocent.png';
import puzzled from 'sharedAssets/faces/puzzled.webp';

export default defineShot(({ scene, camera, cue, mood }) => {
  const kid = child({ at: [0.75, 0, 0.6] });
  addSunnyStreet({ scene, mood });
  scene.add(sign({ text: '< SCHOOL', at: [-0.35, 0, -0.5] }), kid);
  kid.face(puzzled).lookTo(mark(-5, 1.6, 2), { at: cue('school') }).face(innocent, { at: cue('left') }).pose('shrug', { at: cue('left') });
  camera.place([0, 1.6, 9], [0, 1.05, 0], { fov: 32 }).pushIn(0.12);
});

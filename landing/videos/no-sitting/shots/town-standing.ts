import { defineShot } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { alvarez } from '../assets/alvarez';
import { mayor } from '../assets/mayor';
import { narrator } from '../assets/narrator';
import fedUp from 'sharedAssets/faces/fedUp.webp';
import innocent from 'sharedAssets/faces/innocent.png';
export default defineShot(({ scene, camera, cue, mood }) => {
  const a = alvarez(), m = mayor(), n = narrator();
  n.position.set(0, 0, 0.4); a.position.set(-1.1, 0, 0); m.position.set(1.1, 0, 0);
  addSunnyStreet({ scene, mood });
  scene.add(a, m, n);
  a.face(fedUp);
  n.face(innocent, { at: cue('illegal') });
  a.pose('crossArms'); m.pose('stand').pose('shrug', { at: cue('illegal') });
  camera.place([0, 1.6, 11.2], [0, 1.2, 0], { fov: 32 }).pushIn(0.15);
});

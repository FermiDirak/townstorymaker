import { defineShot } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { baker } from '../assets/baker';
import { grandma } from '../assets/grandma';
import { mayor } from '../assets/mayor';
import { narrator } from '../assets/narrator';
import { teacher } from '../assets/teacher';
import fedUp from 'sharedAssets/faces/fedUp.webp';
import innocent from 'sharedAssets/faces/innocent.png';
import puzzled from 'sharedAssets/faces/puzzled.webp';

export default defineShot(({ scene, camera, cue, mood }) => {
  const me = narrator({ at: [0, 0, 1] });
  const boss = mayor({ at: [1.3, 0, 0.2] });
  const gran = grandma({ at: [-1.3, 0, 0.2] });
  const others = [baker({ at: [-2.7, 0, -0.3] }), teacher({ at: [2.7, 0, -0.3] })];
  addSunnyStreet({ scene, mood });
  scene.add(me, boss, gran, ...others);
  boss.pose('crossArms', { at: cue('nobody') });
  others.forEach((person) => person.pose('shrug', { at: cue('edits') }));
  others[0].face(fedUp);
  others[1].face(puzzled, { at: cue('edits') });
  me.face(innocent, { at: cue('nobody') });
  gran.lookTo(me, { at: cue('edits') });
  camera.place([0, 1.75, 8.4], [0, 1.05, 0], { fov: 32 }).pushIn(0.18);
});

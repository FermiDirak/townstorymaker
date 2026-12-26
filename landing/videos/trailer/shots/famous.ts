import { defineShot } from 'townstorymaker';
import { baker } from '../assets/baker';
import { child } from '../assets/child';
import { mayor } from '../assets/mayor';
import { narrator } from '../assets/narrator';
import { teacher } from '../assets/teacher';
import { finishStage, theatre } from '../assets/theatre';
import innocent from 'sharedAssets/faces/innocent.png';
import overjoyed from 'sharedAssets/faces/overjoyed.png';

export default defineShot(({ scene, camera, cue, sound }) => {
  const cast = [baker({ at: [-2.1, 0, 0] }), narrator({ at: [-1, 0, 0.5] }), mayor({ at: [0, 0, 0] }), child({ at: [1, 0, 0.5] }), teacher({ at: [2.1, 0, 0] })];
  finishStage(scene);
  scene.add(theatre(), ...cast);
  cast.forEach((person, index) => person.face(index === 3 ? innocent : 'happy').face(index === 3 ? innocent : overjoyed, { at: cue('famous') }).pose('handsUp', { at: cue('town') + index * 0.08 }).jump({ at: cue('famous') + index * 0.05, height: 0.3 }));
  sound('ding', { at: cue('famous'), volume: 0.4 });
  camera.place([0, 1.9, 8.2], [0, 1.25, 0], { fov: 32 }).pushIn(0.12);
});

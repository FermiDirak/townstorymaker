import { defineShot } from 'townstorymaker';
import { narrator } from '../assets/narrator';
import { heldUmbrella } from '../assets/umbrella';
import { bedroom } from '../assets/bedroom';
import puzzled from 'sharedAssets/faces/puzzled.webp';

export default defineShot(({ scene, camera, cue, mood }) => {
  mood('cozy');
  const { group } = bedroom();
  const kid = narrator({ at: [0.7, 0, 0], turn: -25 });
  const umbrella = heldUmbrella();
  scene.add(group, kid, umbrella);
  kid.face('worried').carry(umbrella, { hand: 'both' }).pose('hold').talk({ start: cue('Grandma'), end: cue('this', 'end') });
  kid.lookTo(umbrella, { at: cue('whose') }).lookTo(null, { at: cue('this') }).face(puzzled, { at: cue('this') });
  camera.frame(kid, { size: 'medium', angle: -15 }).pushIn(0.1);
});

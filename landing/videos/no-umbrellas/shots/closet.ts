import { defineShot } from 'townstorymaker';
import { narrator } from '../assets/narrator';
import { heldUmbrella } from '../assets/umbrella';
import { bedroom } from '../assets/bedroom';
import traumatized from 'sharedAssets/faces/traumatized.webp';

export default defineShot(({ scene, camera, cue, mood, sound }) => {
  mood('cozy');
  const { group } = bedroom();
  const kid = narrator({ at: [0.75, 0, -1.2], turn: 50 });
  const umbrella = heldUmbrella({ standingAt: [1.45, 0.1, -2.15] });
  scene.add(group, kid, umbrella);
  kid.face('neutral').reachTo(umbrella, { at: 0.2, until: cue('umbrella') });
  kid.carry(umbrella, { at: cue('umbrella'), hand: 'both', tilt: 0 }).pose('hold', { at: cue('umbrella') }).turnTo(10, { at: cue('umbrella') }).face(traumatized, { at: cue('umbrella') });
  sound('whoosh', { at: cue('umbrella'), volume: 0.4 });
  camera.place([1, 1.5, 4.6], [1, 1.05, -1.6], { fov: 32 }).pushIn(0.15);
});

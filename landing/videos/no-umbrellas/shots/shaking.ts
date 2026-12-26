import { defineShot } from 'townstorymaker';
import { narrator } from '../assets/narrator';
import { heldUmbrella } from '../assets/umbrella';
import { bedroom } from '../assets/bedroom';
import traumatized from 'sharedAssets/faces/traumatized.webp';

export default defineShot(({ scene, camera, cue, mood, onFrame }) => {
  mood('cozy');
  const { group } = bedroom();
  const kid = narrator({ at: [0.4, 0, 0] });
  const umbrella = heldUmbrella();
  scene.add(group, kid, umbrella);
  kid.carry(umbrella, { hand: 'both' }).pose('hold').face('worried').face(traumatized, { at: cue('shaking') });
  onFrame((time) => {
    const strength = time > cue('hands') ? 0.018 : 0;
    kid.position.x = 0.4 + Math.sin(time * 55) * strength;
  });
  camera.frame(kid, { size: 'close' }).pushIn(0.1);
});

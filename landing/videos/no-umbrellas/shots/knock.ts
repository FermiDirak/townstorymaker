import { defineShot } from 'townstorymaker';
import { grandma } from '../assets/grandma';
import { narrator } from '../assets/narrator';
import { heldUmbrella } from '../assets/umbrella';
import { bedroom } from '../assets/bedroom';
import { mark } from '../assets/mark';
import traumatized from 'sharedAssets/faces/traumatized.webp';

export default defineShot(({ scene, camera, cue, mood, sound }) => {
  mood('cozy');
  const { group, seat } = bedroom();
  const gran = grandma();
  const kid = narrator({ at: [0, 0, 0], turn: -40 });
  const umbrella = heldUmbrella();
  scene.add(group, gran, kid, umbrella);
  gran.sitOn(seat).face('sad');
  kid.carry(umbrella, { hand: 'both' }).pose('hold').face('sad');
  for (const person of [gran, kid]) person.lookTo(mark(5, 1.4, 3), { at: cue('knock') }).face(traumatized, { at: cue('knock') });
  kid.turnTo(-5, { at: cue('knock') });
  sound('knock', { at: cue('knock'), volume: 0.9 });
  camera.frame([gran, kid], { size: 'full' }).still().shake({ at: cue('knock'), seconds: 0.35, amount: 0.04 });
});

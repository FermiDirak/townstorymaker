import { chair, defineShot } from 'townstorymaker';
import { agent } from '../assets/agent';
import { narrator } from '../assets/narrator';
import { addRainyStreet } from '../assets/rainyStreet';

export default defineShot(({ scene, camera, cue, onFrame, random, mood }) => {
  addRainyStreet({ scene, random, onFrame, mood });
  const seat = chair({ at: [0.5, 0, 0], turn: -15, color: '#d8352c' });
  const me = narrator();
  const robot = agent({ at: [-1, 0, 0.1], turn: 30 });
  scene.add(seat, me, robot);
  me.sitOn(seat).face('neutral').talk({ start: cue('hold'), end: cue('longer', 'end') });
  me.pose('point', { at: cue('look') });
  camera.place([0, 1.4, 4.9], [-0.1, 0.95, 0], { fov: 32 }).pushIn(0.12);
});

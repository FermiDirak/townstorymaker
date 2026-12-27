import { chair, defineShot } from 'townstorymaker';
import { agent, ease } from '../assets/agent';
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
  const told = cue('longer', 'end') - 0.15;
  onFrame((time) => {
    // Listens, blinks, then puts a hand up: on it.
    const ready = ease(time, told, 0.2);
    robot.move({
      right: { out: 12 + ready * 104, bend: 18 - ready * 14 },
      look: 22 * ease(time, 0.1), tilt: 7 * ease(time, 0.1) * (1 - ready),
      nod: Math.sin(ease(time, told, 0.35) * Math.PI) * 9,
      isBlinking: Math.abs(time - cue('look')) < 0.07,
      isHappy: time > told + 0.1,
    });
  });
  camera.place([0, 1.4, 4.9], [-0.1, 0.95, 0], { fov: 32 }).pushIn(0.12);
});

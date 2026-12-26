import { defineShot } from 'townstorymaker';
import { grandma } from '../assets/grandma';
import { grandpa } from '../assets/mayor';
import { addRainyStreet } from '../assets/rainyStreet';
import { streetLantern } from '../assets/streetLantern';

export default defineShot(({ scene, camera, duration, mood, onFrame, random }) => {
  addRainyStreet({ scene, random, onFrame, mood, isNight: true });
  const him = grandpa({ at: [-0.2, 0, 1], turn: 180 });
  const gran = grandma({ at: [0.75, 0, 3], turn: 180 });
  scene.add(him, gran, streetLantern({ at: [-1.3, 0, -0.6], isBright: true }));
  him.walkTo([-0.4, 0, -2], { start: 0.2, end: duration });
  camera.place([0.4, 1.9, 7.5], [0, 1.2, 0], { fov: 32 }).still();
});

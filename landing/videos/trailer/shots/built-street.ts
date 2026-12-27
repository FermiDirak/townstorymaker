import { box, defineShot } from 'townstorymaker';
import { agent, ease } from '../assets/agent';
import { hedge, leafyTree } from '../assets/greenery';
import { pop } from '../assets/pop';
import { streetLantern } from '../assets/streetLantern';
import { sunny } from '../assets/sunnyStreet';
import { townhouse } from '../assets/townhouse';

export default defineShot(({ scene, camera, cue, onFrame, mood, sound }) => {
  sunny({ scene, mood });
  const robot = agent({ at: [0, 0, 2.4] });
  const things = [
    townhouse({ wall: '#eec98f', roof: '#51688a', door: '#3f7382', hasTimber: true, at: [-3.6, 0, -2.4] }), townhouse({ wall: '#8fb5ad', roof: '#7a4c52', door: '#a8583f', at: [3.6, 0, -2.4] }),
    townhouse({ wall: '#b59ac9', roof: '#5c4a78', door: '#e0a84f', at: [0, 0, -2.8], height: 3.1 }),
    leafyTree({ at: [-1.85, 0, -1] }), leafyTree({ at: [1.85, 0, -1], turn: 70 }), hedge({ at: [-4.4, 0, -1.6] }), hedge({ at: [4.4, 0, -1.6] }),
    streetLantern({ at: [-3.1, 0, 0.6] }), streetLantern({ at: [3.1, 0, 0.6] }),
  ];
  scene.add(box({ size: [60, 0.02, 40], surface: 'grass', color: '#7cb35f' }), box({ size: [60, 0.03, 2.2], surface: 'cobbles', color: '#b5aca6', accent: '#7c7478', at: [0, 0, 1.8] }), robot, ...things);
  const first = cue('agent');
  things.forEach((_, index) => sound('pop', { at: first + index * 0.13, volume: 0.45 }));
  onFrame((time) => {
    things.forEach((thing, index) => pop(thing, time, first + index * 0.13));
    robot.position.y = Math.abs(Math.sin(time * 9)) * 0.12;
    // Conducts the street into place, one arm per beat.
    const up = ease(time, first - 0.25);
    const beat = Math.sin(time * 9) * 28;
    robot.move({ left: { out: 12 + up * (108 + beat), bend: 18 }, right: { out: 12 + up * (108 - beat), bend: 18 }, tilt: beat * 0.2 * up, isHappy: time > first });
  });
  camera.place([0, 2.4, 11.5], [0, 1.6, 0], { fov: 32 }).pushIn(0.1);
});

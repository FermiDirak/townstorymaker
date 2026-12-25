import { box, defineShot, house, lamp, tree } from 'townstorymaker';
import { agent } from '../assets/agent';
import { pop } from '../assets/pop';

export default defineShot(({ scene, camera, cue, onFrame, sound }) => {
  const robot = agent({ at: [0, 0, 2.4] });
  const things = [
    house({ at: [-4.2, 0, -3], color: '#e58f65' }), house({ at: [4.2, 0, -3], color: '#7fb7be', roof: '#3f6f78' }),
    house({ at: [0, 0, -3.6], color: '#b48ac7', roof: '#6b4a8a' }),
    tree({ at: [-2.2, 0, -1] }), tree({ at: [2.2, 0, -1] }),
    lamp({ at: [-3.3, 0, 0.6] }), lamp({ at: [3.3, 0, 0.6] }),
  ];
  scene.add(box({ size: [60, 0.02, 40], color: '#7cb35f' }), box({ size: [60, 0.03, 2.2], color: '#d9d4c8', at: [0, 0, 1.8] }), robot, ...things);
  const first = cue('agent');
  things.forEach((_, index) => sound('pop', { at: first + index * 0.13, volume: 0.45 }));
  onFrame((time) => {
    things.forEach((thing, index) => pop(thing, time, first + index * 0.13));
    robot.position.y = Math.abs(Math.sin(time * 9)) * 0.12;
  });
  camera.place([0, 2.4, 11.5], [0, 1.6, 0], { fov: 32 }).pushIn(0.1);
});

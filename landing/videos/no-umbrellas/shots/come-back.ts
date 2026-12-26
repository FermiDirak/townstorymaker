import { defineShot } from 'townstorymaker';
import { PointLight } from 'three';
import { rain } from '../assets/rain';
import { closedUmbrella } from '../assets/umbrella';
import { entry } from '../assets/entry';

export default defineShot(({ scene, camera, mood, onFrame, random }) => {
  mood('rainyNight');
  const { group, door } = entry({ isNight: true });
  const drops = rain({ random, depth: 3, at: [0, 0, -2.2] });
  door.hinge.rotation.y = 1.9;
  const glow = new PointLight('#ffd9a0', 9, 5);
  glow.position.set(1.4, 1.6, 1.6);
  onFrame(drops.fall);
  scene.add(glow, group, drops.group, closedUmbrella({ at: [0.95, 0, 0.3], tilt: 6 }));
  camera.place([0.8, 1.1, 5], [0.6, 0.65, 0], { fov: 32 }).pushIn(0.3);
});

import { defineShot } from 'townstorymaker';
import { agent, ease } from '../assets/agent';
import { mayor } from '../assets/mayor';
import { mark } from '../assets/mark';
import { addRainyStreet } from '../assets/rainyStreet';
import fedUp from 'sharedAssets/faces/fedUp.webp';

export default defineShot(({ scene, camera, cue, onFrame, random, mood }) => {
  addRainyStreet({ scene, random, onFrame, mood });
  const boss = mayor({ at: [0.5, 0, 0] });
  const robot = agent({ at: [-1.2, 0, 0.5], turn: 25 });
  scene.add(boss, robot);
  boss.lookTo(mark(0.5, 6, 4), { at: cue('even') }).face(fedUp, { at: cue('rain') }).pose('shrug', { at: cue('rain') });
  const rain = cue('rain');
  onFrame((time) => {
    // Points at the sky, then looks very pleased with itself.
    const up = ease(time, cue('even'), 0.3);
    robot.move({ right: { out: 12 + up * 104, bend: 18 - up * 14 }, nod: up * -12 * (1 - ease(time, rain)), look: ease(time, rain) * 22, tilt: up * 5, isHappy: time > rain });
    robot.position.y = Math.max(0, Math.sin(ease(time, rain, 0.3) * Math.PI)) * 0.12;
  });
  camera.place([0, 1.6, 6.4], [0, 1.15, 0], { fov: 32 }).pullOut(0.12);
});

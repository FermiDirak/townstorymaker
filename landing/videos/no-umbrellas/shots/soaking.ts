import { defineShot } from 'townstorymaker';
import { mayor } from '../assets/mayor';
import { puddle } from '../assets/puddle';
import { rain } from '../assets/rain';
import { entry } from '../assets/entry';

export default defineShot(({ scene, camera, cue, mood, onFrame, random, sound }) => {
  mood('cozy');
  const { group, door } = entry();
  const drops = rain({ random, count: 200, width: 5, depth: 3, at: [0, 0, -2.2] });
  const boss = mayor({ at: [0, 0, -0.75] });
  scene.add(group, drops.group, boss, puddle({ at: [0, 0, -0.6], radius: 0.65 }));
  boss.face('sad');
  const opens = cue('was');
  onFrame((time) => {
    drops.fall(time);
    // His hat would show through the gap above the closed door.
    boss.visible = time >= opens;
    const open = Math.min(1, Math.max(0, (time - opens) / 0.3));
    door.hinge.rotation.y = -1.9 * (1 - (1 - open) ** 3);
  });
  boss.pose('slump', { at: cue('soaking') });
  sound('whoosh', { at: opens, volume: 0.4 });
  camera.frame(boss, { size: 'full' }).pushIn(0.2);
});

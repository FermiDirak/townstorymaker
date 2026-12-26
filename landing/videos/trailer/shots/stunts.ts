import { defineShot } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { baker } from '../assets/baker';
import { grandma } from '../assets/grandma';
import { teacher } from '../assets/teacher';
import overjoyed from 'sharedAssets/faces/overjoyed.png';
import puzzled from 'sharedAssets/faces/puzzled.webp';
import traumatized from 'sharedAssets/faces/traumatized.webp';

export default defineShot(({ scene, camera, cue, duration, onFrame, sound, mood }) => {
  const gran = grandma();
  const fans = [baker({ at: [-1.6, 0, 0], turn: 10 }), teacher({ at: [1.6, 0, 0], turn: -10 })];
  addSunnyStreet({ scene, mood });
  scene.add(gran, ...fans);
  const start = cue('own');
  const seconds = duration - start - 0.35;
  gran.pose('handsUp').face(overjoyed);
  fans.forEach((fan, index) => fan.lookTo(gran.head).face('neutral').face(index === 0 ? traumatized : puzzled, { at: start + 0.2 }));
  onFrame((time) => {
    const t = Math.min(1, Math.max(0, (time - start) / seconds));
    gran.position.set(-6 + 12 * t, 0.3 + Math.sin(t * Math.PI) * 2, 0.8);
    gran.rotation.z = -t * Math.PI * 4;
  });
  sound('whoosh', { at: start, volume: 0.6 });
  sound('boing', { at: start, volume: 0.35 });
  camera.place([0, 1.9, 8], [0, 1.5, 0], { fov: 32 }).still();
});

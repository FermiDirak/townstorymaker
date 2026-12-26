import { defineShot } from 'townstorymaker';
import { addSunnyStreet } from '../assets/sunnyStreet';
import { baker } from '../assets/baker';
import { grandma } from '../assets/grandma';
import { teacher } from '../assets/teacher';

export default defineShot(({ scene, camera, cue, duration, onFrame, sound, mood }) => {
  const gran = grandma();
  const fans = [baker({ at: [-1.6, 0, 0], turn: 10 }), teacher({ at: [1.6, 0, 0], turn: -10 })];
  addSunnyStreet({ scene, mood });
  scene.add(gran, ...fans);
  const start = cue('own');
  const seconds = duration - start - 0.35;
  gran.pose('handsUp').face('happy');
  fans.forEach((fan) => fan.lookTo(gran.head).face('neutral').face('shocked', { at: start + 0.2 }));
  onFrame((time) => {
    const t = Math.min(1, Math.max(0, (time - start) / seconds));
    gran.position.set(-6 + 12 * t, 0.3 + Math.sin(t * Math.PI) * 2, 0.8);
    gran.rotation.z = -t * Math.PI * 4;
  });
  sound('whoosh', { at: start, volume: 0.6 });
  sound('boing', { at: start, volume: 0.35 });
  camera.place([0, 1.9, 8], [0, 1.5, 0], { fov: 32 }).still();
});

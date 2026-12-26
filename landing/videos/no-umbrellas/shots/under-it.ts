import { defineShot } from 'townstorymaker';
import { PointLight } from 'three';
import { grandma } from '../assets/grandma';
import { grandpa } from '../assets/mayor';
import { narrator } from '../assets/narrator';
import { openUmbrella } from '../assets/umbrella';
import { addRainyStreet } from '../assets/rainyStreet';

export default defineShot(({ scene, camera, mood, onFrame, random }) => {
  addRainyStreet({ scene, random, onFrame, mood, dryRadius: 1 });
  const him = grandpa({ at: [-0.42, 0, 0], turn: 15 });
  const gran = grandma({ at: [0.42, 0, 0], turn: -15 });
  const kid = narrator({ at: [1.5, 0, -0.5] });
  const umbrella = openUmbrella({ radius: 1.15 });
  // The canopy shades their faces, so a soft light lifts them.
  const glow = new PointLight('#ffe2c0', 7, 6);
  glow.position.set(0, 1.5, 2.2);
  scene.add(him, gran, kid, umbrella, glow);
  him.pose('hold').carry(umbrella, { hand: 'left' }).face('hopeful').lookTo(gran, { at: 0.7 }).face('happy', { at: 0.9 });
  gran.face('neutral').lookTo(him, { at: 1.2 }).face('happy', { at: 1.4 });
  kid.face('neutral').face('happy', { at: 1.9 }).pose('handsUp', { at: 1.9 });
  camera.place([0.4, 0.8, 7.4], [0.4, 1.75, 0], { fov: 36 }).pullOut(0.12);
});

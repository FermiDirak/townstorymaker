import { box } from 'townstorymaker';
import type { Group, Scene } from 'three';
import { blob, gather, paint, rod } from '../building/parts';

/** A wooden stage with velvet curtains. Its floor is at y = 0. */
export function theatre(): Group {
  const velvet = [paint('#a3364a', 0.9), paint('#8c2b3f', 0.9)];
  const gold = paint('#e0b457', 0.3);
  return gather('theatre', [
    box({ size: [17, 0.3, 6], surface: 'planks', color: '#a9774f', accent: '#5f4031', at: [0, -0.3, 0] }),
    box({ size: [17.2, 0.12, 0.16], color: '#e0b457', round: 0.05, at: [0, -0.13, 3.05] }),
    box({ size: [60, 0.2, 40], color: '#3a3238', at: [0, -1.2, 14] }),
    ...Array.from({ length: 44 }, (_, index) => rod(0.24, 7, velvet[index % 2], [-8.4 + index * 0.39, 3.4, -2.8 - (index % 2) * 0.12])),
    ...[-1, 1].flatMap((side) => [0, 1, 2, 3].map((fold) => rod(0.26, 7, velvet[fold % 2], [side * (5.3 + fold * 0.4), 3.4, 1.6]))),
    ...[-3, -1.5, 0, 1.5, 3].map((x) => blob([0.24, 0.2, 0.2], gold, [x, 0.03, 2.8])),
  ]);
}

/** The finish that suits classic people. */
export function finishStage(scene: Scene): void {
  scene.userData.finish = {
    exposure: 1.08, glow: { strength: 0.08, radius: 0.5, threshold: 1 }, shading: { radius: 0.32, strength: 1 }, saturation: 1.05, contrast: 1.04, tint: [1, 1, 1],
  };
}

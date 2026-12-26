import { box, stretchToSize, surface } from 'townstorymaker';
import { MeshStandardMaterial, PlaneGeometry, PointLight, TorusGeometry, type Group } from 'three';
import { blob, gather, paint, part, rod, slab } from '../building/parts';
import { picture } from './furniture';

type Point = [number, number, number];

/** The Mayor's lit window, high in a brick wall. He stands behind it, at z = -0.6. */
export function mayorWindow(): Group {
  const brick = (size: Point, at: Point) => box({ size, surface: 'brick', color: '#80566a', accent: '#a8939c', at });
  const stone = '#eadfce';
  const curtain = paint('#7c3f52', 0.9);
  const room = new MeshStandardMaterial({ color: '#f3c777', emissive: '#ffbe62', emissiveIntensity: 0.5, roughness: 1 });
  const group = gather('mayorWindow', [
    brick([6, 3.2, 0.3], [0, -2, 0]),
    brick([6, 3, 0.3], [0, 3.1, 0]),
    brick([2.1, 1.9, 0.3], [-1.95, 1.2, 0]),
    brick([2.1, 1.9, 0.3], [1.95, 1.2, 0]),
    part(new PlaneGeometry(6, 6), room, [0, 3, -1.8]),
    part(stretchToSize(slab([6, 0.1, 1.8], paint('#fff'), [0, 0, 0]).geometry, 'planks'), surface('planks'), [0, 0.55, -1]),
    picture({ at: [0.62, 2.35, -1.74] }),
    picture({ at: [-0.6, 2.2, -1.74], kind: 'boat' }),
    box({ size: [2.3, 0.16, 0.62], color: stone, round: 0.04, at: [0, 1.06, 0.12] }),
    box({ size: [2.2, 0.2, 0.46], color: stone, round: 0.04, at: [0, 3.04, 0.06] }),
    box({ size: [0.34, 0.3, 0.52], color: stone, round: 0.05, at: [0, 3.02, 0.08] }),
    box({ size: [0.14, 1.9, 0.42], color: stone, round: 0.03, at: [-0.93, 1.2, 0.05] }),
    box({ size: [0.14, 1.9, 0.42], color: stone, round: 0.03, at: [0.93, 1.2, 0.05] }),
    ...[-1, 1].flatMap((side) => [
      ...[0, 1, 2].map((fold) => rod(0.075, 1.7, curtain, [side * (0.83 - fold * 0.1), 2.15, -0.2 + (fold % 2) * 0.045], [0, 0, side * fold * 0.04])),
      part(new TorusGeometry(0.15, 0.028, 8, 20), paint('#d9b56a', 0.4), [side * 0.74, 1.72, -0.17], [Math.PI / 2, 0, 0]),
    ]),
    box({ size: [1.9, 0.24, 0.16], color: '#7c3f52', round: 0.07, at: [0, 2.86, -0.14] }),
    ...Array.from({ length: 9 }, (_, index) => blob([0.09, 0.13, 0.09], paint('#d9b56a', 0.5), [-0.8 + index * 0.2, 2.84, -0.08])),
    ...Array.from({ length: 26 }, (_, index) => blob(
      [0.28, 0.24, 0.16], paint(['#4d8a58', '#3f7550', '#5d9c62'][index % 3]), [-1.45 + Math.sin(index * 2.1) * 0.24 - index * 0.012, -0.3 + index * 0.16, 0.19],
    )),
  ]);
  const glow = new PointLight('#ffd9a0', 1.6, 4, 1.5);
  glow.position.set(0, 1.9, 1.1);
  group.add(glow);
  return group;
}

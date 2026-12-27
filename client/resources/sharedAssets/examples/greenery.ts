import { CylinderGeometry, SphereGeometry, type Group, type Mesh } from 'three';
import { blob, gather, paint, part, rod, slab } from 'sharedAssets/building/parts';

type Point = [number, number, number];
type Placement = { at?: Point; turn?: number };

/** Leaves: a ball with a bumpy skin. */
function clump(radius: number, color: string, at: Point): Mesh {
  const geometry = new SphereGeometry(radius, 44, 30);
  const points = geometry.getAttribute('position');
  for (let index = 0; index < points.count; index += 1) {
    const [x, y, z] = [points.getX(index), points.getY(index), points.getZ(index)].map((value) => value / radius);
    const bump = 1 + 0.075 * Math.sin(x * 7 + at[0] * 5) * Math.sin(y * 8 + at[1] * 3) * Math.sin(z * 7) + 0.03 * Math.sin(x * 19) * Math.sin(y * 17) * Math.sin(z * 18);
    points.setXYZ(index, x * radius * bump, y * radius * bump * 0.92, z * radius * bump);
  }
  geometry.computeVertexNormals();
  return part(geometry, paint(color, 0.6), at);
}

/** A round, leafy tree, 3.4 tall. */
export function leafyTree({ at, turn }: Placement = {}): Group {
  const bark = paint('#6f4c39', 0.85);
  return gather('leafyTree', [
    part(new CylinderGeometry(0.1, 0.19, 1.6, 14), bark, [0, 0.8, 0], [0, 0, 0.04]),
    rod(0.05, 0.6, bark, [0.24, 1.6, 0], [0, 0, -0.7]),
    rod(0.05, 0.6, bark, [-0.26, 1.5, 0.05], [0, 0, 0.8]),
    clump(0.72, '#4d8a58', [0, 2.3, 0]),
    clump(0.52, '#5d9c62', [0.55, 2.02, 0.2]),
    clump(0.5, '#447d54', [-0.56, 1.98, 0.1]),
    clump(0.46, '#6cab69', [0.18, 2.82, 0.12]),
    clump(0.4, '#5d9c62', [-0.3, 2.62, 0.34]),
    clump(0.34, '#6cab69', [0.28, 2.3, 0.56]),
  ], at, turn);
}

/** A low hedge, 2 wide. */
export function hedge({ at, turn }: Placement = {}): Group {
  return gather('hedge', Array.from({ length: 7 }, (_, index) => (
    clump(0.27 + (index % 3) * 0.03, ['#4d8a58', '#5d9c62', '#447d54'][index % 3], [-0.9 + index * 0.3, 0.28 + (index % 2) * 0.05, (index % 2) * 0.08])
  )), at, turn);
}

/** A white picket fence, 2 wide. */
export function picketFence({ at, turn }: Placement = {}): Group {
  const white = paint('#f3ede2', 0.65);
  return gather('picketFence', [
    slab([2, 0.06, 0.04], white, [0, 0.24, -0.04]),
    slab([2, 0.06, 0.04], white, [0, 0.52, -0.04]),
    ...Array.from({ length: 9 }, (_, index) => rod(0.048, 0.62, white, [-0.9 + index * 0.225, 0.36, 0])),
  ], at, turn);
}

/** A clay pot with flowers. */
export function flowerPot({ at, turn, color = '#f4c95a' }: Placement & { color?: string } = {}): Group {
  return gather('flowerPot', [
    part(new CylinderGeometry(0.17, 0.12, 0.28, 24), paint('#b86f52'), [0, 0.14, 0]),
    part(new CylinderGeometry(0.19, 0.19, 0.06, 24), paint('#c47d5e'), [0, 0.28, 0]),
    clump(0.2, '#4d8a58', [0, 0.42, 0]),
    ...Array.from({ length: 8 }, (_, index) => blob(
      [0.1, 0.09, 0.1], paint(color), [Math.sin(index * 2.4) * 0.17, 0.46 + (index % 3) * 0.06, Math.cos(index * 2.4) * 0.17],
    )),
  ], at, turn);
}

import { box } from 'townstorymaker';
import { CircleGeometry, CylinderGeometry, MeshStandardMaterial, PointLight, TorusGeometry, type Group } from 'three';
import { blob, gather, paint, part } from 'sharedAssets/building/parts';

type Point = [number, number, number];
type Placement = { at?: Point; turn?: number };

const WOOD = '#94603c';

/** A bed with a quilt, lying left to right: the headboard is on the left. 2.5 long, and the mattress is 0.66 high. */
export function quiltBed({ at, turn }: Placement = {}): Group {
  const wood = paint(WOOD, 0.5);
  return gather('quiltBed', [
    box({ size: [2.4, 0.22, 1.42], surface: 'planks', color: WOOD, at: [0, 0.22, 0] }),
    box({ size: [2.3, 0.24, 1.36], color: '#f6f0e4', round: 0.1, at: [0, 0.4, 0] }),
    box({ size: [1.62, 0.2, 1.5], surface: 'quilt', color: '#7d9cc0', accent: '#f3dcc2', round: 0.09, at: [0.36, 0.49, 0] }),
    box({ size: [1.6, 0.34, 0.07], surface: 'quilt', color: '#7d9cc0', accent: '#f3dcc2', round: 0.03, at: [0.36, 0.26, 0.73] }),
    box({ size: [0.24, 0.1, 1.5], color: '#fbf4e8', round: 0.05, at: [-0.5, 0.62, 0] }),
    blob([0.5, 0.26, 0.66], paint('#fffaf0', 0.95), [-0.88, 0.75, -0.33], [0, 0, -0.35]),
    blob([0.5, 0.26, 0.66], paint('#f3dfe4', 0.95), [-0.88, 0.75, 0.33], [0, 0, -0.35]),
    box({ size: [0.1, 1.1, 1.46], surface: 'planks', color: WOOD, round: 0.045, at: [-1.24, 0.1, 0] }),
    part(new CylinderGeometry(0.5, 0.5, 0.1, 40, 1, false, 0, Math.PI), wood, [-1.24, 1.16, 0], [0, 0, Math.PI / 2]),
    box({ size: [0.1, 0.62, 1.46], surface: 'planks', color: WOOD, round: 0.045, at: [1.22, 0.1, 0] }),
    ...[-1.24, 1.22].flatMap((x) => [-0.7, 0.7].flatMap((z) => [
      part(new CylinderGeometry(0.055, 0.07, x < 0 ? 1.34 : 0.86, 18), wood, [x, x < 0 ? 0.67 : 0.43, z]),
      blob([0.16, 0.16, 0.16], wood, [x, x < 0 ? 1.4 : 0.92, z]),
    ])),
  ], at, turn);
}

/** A little table with a glowing lamp, 1.3 tall. */
export function bedsideLamp({ at, turn }: Placement = {}): Group {
  const brass = paint('#c89a4c', 0.3);
  const shade = new MeshStandardMaterial({ color: '#ffe1a8', emissive: '#ffbf66', emissiveIntensity: 0.75, roughness: 0.9, side: 2 });
  const group = gather('bedsideLamp', [
    box({ size: [0.52, 0.06, 0.46], surface: 'planks', color: WOOD, round: 0.03, at: [0, 0.66, 0] }),
    box({ size: [0.44, 0.24, 0.4], surface: 'planks', color: '#a36c46', at: [0, 0.42, 0] }),
    blob([0.05, 0.05, 0.05], brass, [0, 0.54, 0.215]),
    ...[-1, 1].flatMap((x) => [-1, 1].map((z) => part(new CylinderGeometry(0.028, 0.02, 0.44, 12), paint(WOOD, 0.5), [x * 0.18, 0.22, z * 0.16]))),
    blob([0.2, 0.24, 0.2], paint('#7fa6a0', 0.25), [0, 0.84, 0]),
    part(new CylinderGeometry(0.016, 0.016, 0.18, 10), brass, [0, 0.98, 0]),
    part(new CylinderGeometry(0.12, 0.215, 0.25, 32, 1, true), shade, [0, 1.13, 0]),
  ], at, turn);
  const glow = new PointLight('#ffc384', 1.5, 3.2, 1.7);
  glow.position.set(0, 1.25, 0.45);
  group.add(glow);
  return group;
}

/** An oval braided rug, 3 by 1.9. */
export function braidedRug({ at, turn }: Placement = {}): Group {
  const colors = ['#8c6f86', '#ecd9bd', '#7f9aa8', '#ecd9bd', '#a98399', '#e3c8a8', '#8c6f86'];
  return gather('braidedRug', colors.flatMap((color, index) => {
    const size = 1.5 - index * 0.2;
    const disc = part(new CircleGeometry(size, 64), paint(color, 0.98), [0, 0.012 + index * 0.002, 0], [-Math.PI / 2, 0, 0]);
    const braid = part(new TorusGeometry(size - 0.03, 0.032, 8, 72), paint(color, 0.98), [0, 0.016, 0], [-Math.PI / 2, 0, 0]);
    disc.scale.y = 0.63;
    braid.scale.y = 0.63;
    return [disc, braid];
  }), at, turn);
}

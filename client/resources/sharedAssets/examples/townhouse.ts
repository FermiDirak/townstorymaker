import { stretchToSize, surface } from 'townstorymaker';
import { CircleGeometry, TorusGeometry, type Group, type Mesh } from 'three';
import { blob, cutout, gather, light, paint, part, rod, slab } from 'sharedAssets/building/parts';

type Point = [number, number, number];
type Look = { wall?: string; roof?: string; trim?: string; door?: string; flowers?: string; hasTimber?: boolean; width?: number; height?: number; at?: Point; turn?: number };

const DEPTH = 2.6;
const PITCH = 1.05;

function windowParts(x: number, y: number, trim: string, shutter: string, flowers: string | null): Mesh[] {
  const frame = paint(trim, 0.6);
  const parts = [
    slab([0.62, 0.8, 0.05], frame, [x, y, 0.02]),
    slab([0.5, 0.68, 0.05], light('#ffcf7d', 0.72), [x, y, 0.035]),
    slab([0.035, 0.68, 0.03], frame, [x, y, 0.07]),
    slab([0.5, 0.035, 0.03], frame, [x, y + 0.06, 0.07]),
    slab([0.76, 0.06, 0.16], frame, [x, y - 0.43, 0.07]),
    ...[-1, 1].flatMap((side) => [
      slab([0.22, 0.8, 0.05], paint(shutter), [x + side * 0.43, y, 0.035]),
      ...[-0.2, 0, 0.2].map((offset) => slab([0.16, 0.14, 0.02], paint(shutter, 0.5), [x + side * 0.43, y + offset, 0.065])),
    ]),
  ];
  if (!flowers) return parts;
  parts.push(slab([0.68, 0.14, 0.17], paint('#7c5236'), [x, y - 0.5, 0.15]));
  for (let index = 0; index < 7; index += 1) {
    const across = x - 0.29 + index * 0.097;
    parts.push(
      blob([0.17, 0.15, 0.16], paint('#4f8a55'), [across, y - 0.41, 0.17]),
      blob([0.09, 0.08, 0.09], paint(flowers), [across + 0.02, y - 0.35 + (index % 2) * 0.03, 0.22]),
    );
  }
  return parts;
}

/** A tall storybook house. Its front is at z = 0 and its door is on the ground. */
export function townhouse({
  wall = '#e9c79a', roof = '#5d6f86', trim = '#fbf3e2', door = '#4f7f8c', flowers = '#f4b6c8', hasTimber = false, width = 2.7, height = 3.3, at = [0, 0, 0], turn = 0,
}: Look = {}): Group {
  const half = width / 2;
  const peak = height + half * PITCH;
  const wood = paint('#6b4a38', 0.8);
  const front = stretchToSize(cutout([[-half, 0], [half, 0], [half, height], [0, peak], [-half, height]], DEPTH), 'plaster');
  const slope = Math.atan(PITCH);
  const run = Math.hypot(half, half * PITCH) + 0.34;
  const parts: Mesh[] = [
    part(front, surface('plaster', { color: wall }), [0, 0, -DEPTH]),
    part(stretchToSize(slab([width + 0.06, 0.5, DEPTH + 0.06], paint('#fff'), [0, 0, 0]).geometry, 'brick'), surface('brick', { color: '#8d7f80', accent: '#cfc4bb' }), [0, 0.25, -DEPTH / 2]),
    ...[-1, 1].flatMap((side) => {
      const middle: Point = [side * (half + 0.1) * 0.55, peak - (half + 0.1) * 0.55 * PITCH + 0.05, -DEPTH / 2 + 0.12];
      const tiles = slab([run, 0.13, DEPTH + 0.5], paint('#fff'), [0, 0, 0]);
      return [
        part(stretchToSize(tiles.geometry, 'shingles'), surface('shingles', { color: roof }), middle, [0, 0, -side * slope]),
        slab([run, 0.17, 0.09], paint(trim, 0.6), [middle[0], middle[1] - 0.05, 0.36], [0, 0, -side * slope]),
      ];
    }),
    blob([0.2, 0.2, 0.2], paint(trim, 0.6), [0, peak + 0.17, 0.36]),
    part(stretchToSize(slab([0.42, 1.1, 0.42], paint('#fff'), [0, 0, 0]).geometry, 'brick'), surface('brick', { color: '#96584c' }), [half * 0.55, peak - 0.1, -1.3]),
    slab([0.52, 0.12, 0.52], paint('#7a6b6a'), [half * 0.55, peak + 0.48, -1.3]),
    ...windowParts(-half * 0.5, 2.62, trim, door, flowers),
    ...windowParts(half * 0.5, 2.62, trim, door, flowers),
    ...windowParts(-half * 0.45, 1.32, trim, door, null),
    part(new CircleGeometry(0.2, 28), light('#ffcf7d', 0.7), [0, height + half * 0.36, 0.03]),
    part(new TorusGeometry(0.21, 0.035, 10, 32), paint(trim, 0.6), [0, height + half * 0.36, 0.03]),
    slab([0.035, 0.4, 0.03], paint(trim, 0.6), [0, height + half * 0.36, 0.05]),
    slab([width + 0.08, 0.1, 0.12], paint(trim, 0.6), [0, 2.02, 0.02]),
  ];
  const doorX = half * 0.48;
  const arch = (radius: number, base: number) => {
    const points: [number, number][] = [[-radius, 0], [radius, 0]];
    for (let step = 0; step <= 16; step += 1) points.push([Math.cos((step / 16) * Math.PI) * radius, base + Math.sin((step / 16) * Math.PI) * radius]);
    return points;
  };
  parts.push(
    part(cutout(arch(0.45, 1.25), 0.07), paint(trim, 0.6), [doorX, 0.12, 0]),
    part(cutout(arch(0.36, 1.25), 0.05), paint(door, 0.45), [doorX, 0.12, 0.05]),
    ...[-0.2, 0, 0.2].map((x) => slab([0.012, 1.4, 0.02], paint('#2d3a40'), [doorX + x, 0.85, 0.1])),
    blob([0.08, 0.08, 0.08], paint('#e9c46a', 0.3), [doorX - 0.25, 0.85, 0.14]),
    slab([1.1, 0.12, 0.5], paint('#a7a3a6', 0.7), [doorX, 0.06, 0.2]),
  );
  if (hasTimber) {
    parts.push(
      slab([width, 0.13, 0.06], wood, [0, height - 0.05, 0.02]),
      ...[-1, 1].flatMap((side) => [
        slab([0.13, height - 2, 0.06], wood, [side * (half - 0.07), 2 + (height - 2) / 2, 0.02]),
        slab([0.11, 0.85, 0.05], wood, [side * half * 0.4, height + half * 0.24, 0.02], [0, 0, side * 0.7]),
      ]),
      slab([0.13, height - 2, 0.06], wood, [0, 2 + (height - 2) / 2, 0.02]),
    );
  }
  parts.push(rod(0.02, 0.18, paint('#2f3038', 0.4), [doorX + 0.56, 1.72, 0.1], [Math.PI / 2, 0, 0]), blob([0.13, 0.18, 0.13], light('#ffdc93', 1.4), [doorX + 0.56, 1.6, 0.2]));
  return gather('townhouse', parts, at, turn);
}

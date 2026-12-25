import * as THREE from 'three';
import { house, lamp, tree } from './props';
import { assemble, block, type Placement } from './shapes';

const HOUSES = [
  { color: '#e58f65', roof: '#8f4a3c' },
  { color: '#f2d680', roof: '#5b7f95' },
  { color: '#b99ad1', roof: '#6d4c7d' },
  { color: '#8fc1a9', roof: '#8f4a3c' },
  { color: '#e8a0a8', roof: '#5b7f95' },
];

function cloud(x: number, y: number, z: number): THREE.Group {
  const parts = [block([2.4, 0.8, 1], '#ffffff', [0, 0, 0]), block([1.3, 0.7, 0.9], '#ffffff', [0.2, 0.6, 0])];
  parts.forEach((part) => { part.castShadow = false; });
  return assemble('cloud', { at: [x, y, z] }, ...parts);
}

export function street({ houses = 5, ...placement }: Placement & { houses?: number } = {}): THREE.Group {
  const spacing = 4.6;
  const firstX = (-(houses - 1) * spacing) / 2;
  const homes = Array.from({ length: houses }, (_, index) => (
    house({ ...HOUSES[index % HOUSES.length], at: [firstX + index * spacing, 0, -8.5] })
  ));
  const dashes = Array.from({ length: 13 }, (_, index) => (
    block([0.9, 0.02, 0.12], '#f4e9b8', [-15 + index * 2.5, 0.035, -3.6])
  ));
  return assemble(
    'street',
    placement,
    block([90, 0.4, 60], '#7fb069', [0, -0.22, 0]),
    block([90, 0.06, 3.4], '#c9c5bb', [0, -0.03, 0.2]),
    block([90, 0.06, 3], '#5a5e68', [0, -0.005, -3.6]),
    ...dashes,
    ...homes,
    ...[-6.9, -2.3, 2.3, 6.9].map((x) => tree({ at: [x, 0, -6.2] })),
    lamp({ at: [-3.4, 0, -1.8] }),
    lamp({ at: [3.4, 0, -1.8] }),
    cloud(-6, 9, -16),
    cloud(3, 11, -18),
    cloud(9, 8.5, -15),
  );
}

export function room({
  wall = '#e8c9a0', floor = '#a97b55', ...placement
}: Placement & { wall?: string; floor?: string } = {}): THREE.Group {
  return assemble(
    'room',
    placement,
    block([8, 0.2, 20], floor, [0, -0.1, 6.5]),
    block([8, 6, 0.2], wall, [0, 3, -3]),
    block([0.2, 6, 9], wall, [-4, 3, 1]),
    block([0.2, 6, 9], wall, [4, 3, 1]),
    block([8, 0.22, 0.06], '#f7f2e8', [0, 0.11, -2.88]),
    block([1.9, 1.7, 0.08], '#f7f2e8', [1.5, 2.4, -2.88]),
    block([1.7, 1.5, 0.1], '#bfe3f2', [1.5, 2.4, -2.87]),
    block([0.07, 1.5, 0.12], '#f7f2e8', [1.5, 2.4, -2.86]),
    block([3.4, 0.03, 2.4], '#cf6f5b', [0, 0.01, 0.2]),
  );
}

export function stage({ curtain = '#a3364a', ...placement }: Placement & { curtain?: string } = {}): THREE.Group {
  const folds = Array.from({ length: 16 }, (_, index) => (
    block([0.72, 7, 0.3], curtain, [-5.25 + index * 0.7, 3.5, -2.8 - (index % 2) * 0.12])
  ));
  return assemble(
    'stage',
    placement,
    block([12, 1, 6], '#9a6a48', [0, -0.5, 0]),
    block([12.2, 0.16, 0.2], '#e9c46a', [0, -0.08, 3.05]),
    block([60, 0.2, 40], '#3a3238', [0, -1.1, 14]),
    ...folds,
    block([1.4, 7, 0.5], curtain, [-5.4, 3.5, 1.6]),
    block([1.4, 7, 0.5], curtain, [5.4, 3.5, 1.6]),
  );
}

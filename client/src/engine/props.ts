import * as THREE from 'three';
import {
  assemble, block, place, sphere, tube, writing, type Placement, type Point,
} from './shapes';
import { stretchToSize, surface as surfaceMaterial } from './surfaces';
import type { SurfaceName } from '../../../shared/catalog';

interface Colored extends Placement {
  color?: string;
}

function seat(height: number, z = 0): THREE.Object3D {
  const anchor = new THREE.Object3D();
  anchor.name = 'seat';
  anchor.position.set(0, height, z);
  return anchor;
}

function legs(width: number, depth: number, height: number, color: string): THREE.Mesh[] {
  return [-1, 1].flatMap((x) => [-1, 1].map((z) => (
    block([0.09, height, 0.09], color, [(x * (width - 0.12)) / 2, height / 2, (z * (depth - 0.12)) / 2])
  )));
}

export function chair({ color = '#a8714d', ...placement }: Colored = {}): THREE.Group {
  return assemble(
    'chair',
    placement,
    block([0.8, 0.1, 0.7], color, [0, 0.5, 0]),
    block([0.8, 0.85, 0.1], color, [0, 0.95, -0.32]),
    ...legs(0.8, 0.7, 0.46, color),
    seat(0.55),
  );
}

export function bench({ color = '#a8714d', ...placement }: Colored = {}): THREE.Group {
  return assemble(
    'bench',
    placement,
    block([2.2, 0.1, 0.65], color, [0, 0.5, 0]),
    block([2.2, 0.4, 0.08], color, [0, 0.95, -0.3]),
    ...legs(2.2, 0.6, 0.46, '#4c4f57'),
    block([0.08, 0.5, 0.08], '#4c4f57', [-0.9, 0.75, -0.3]),
    block([0.08, 0.5, 0.08], '#4c4f57', [0.9, 0.75, -0.3]),
    seat(0.55),
  );
}

export function bed({ color = '#6c8ebf', ...placement }: Colored = {}): THREE.Group {
  return assemble(
    'bed',
    placement,
    block([1.5, 0.3, 2.4], '#a8714d', [0, 0.25, 0]),
    block([1.4, 0.25, 2.3], '#f4f1ea', [0, 0.5, 0]),
    block([1.46, 0.2, 1.5], color, [0, 0.58, 0.42]),
    block([0.9, 0.18, 0.45], '#ffffff', [0, 0.7, -0.85]),
    block([1.5, 1.1, 0.12], '#a8714d', [0, 0.55, -1.2]),
    place(seat(0.68, 0), { at: [0.7, 0, 0.1], turn: 90 }),
  );
}

export function table({ color = '#b98258', ...placement }: Colored = {}): THREE.Group {
  return assemble(
    'table',
    placement,
    block([1.8, 0.1, 1], color, [0, 0.95, 0]),
    ...legs(1.8, 1, 0.92, color),
  );
}

export interface Door extends THREE.Group {
  hinge: THREE.Object3D;
}

export function door({ color = '#c65d4b', ...placement }: Colored = {}): Door {
  const hinge = new THREE.Group();
  hinge.position.set(-0.55, 0, 0);
  hinge.add(block([1.1, 2.2, 0.1], color, [0.55, 1.1, 0]), sphere(0.06, '#e9c46a', [0.98, 1.05, 0.09]));
  const frame = assemble(
    'door',
    placement,
    block([0.12, 2.35, 0.2], '#f4f1ea', [-0.62, 1.17, 0]),
    block([0.12, 2.35, 0.2], '#f4f1ea', [0.62, 1.17, 0]),
    block([1.36, 0.12, 0.2], '#f4f1ea', [0, 2.3, 0]),
    hinge,
  );
  return Object.assign(frame, { hinge });
}

export function house({
  color = '#e58f65', roof = '#8f4a3c', ...placement
}: Colored & { roof?: string } = {}): THREE.Group {
  const top = new THREE.Mesh(
    new THREE.ConeGeometry(2.75, 1.5, 4),
    new THREE.MeshStandardMaterial({ color: roof, roughness: 0.8, flatShading: true }),
  );
  top.rotation.y = Math.PI / 4;
  top.position.y = 3.75;
  top.castShadow = true;
  const window = (x: number) => [
    block([0.86, 0.86, 0.08], '#ffffff', [x, 1.9, 1.5]), block([0.7, 0.7, 0.1], '#bfe3f2', [x, 1.9, 1.51]),
  ];
  return assemble(
    'house',
    placement,
    block([3.4, 3, 3], color, [0, 1.5, 0]),
    top,
    block([0.8, 1.5, 0.1], '#6b4636', [0, 0.75, 1.52]),
    ...window(-1.1),
    ...window(1.1),
  );
}

export function tree(placement: Placement = {}): THREE.Group {
  return assemble(
    'tree',
    placement,
    block([0.32, 1.4, 0.32], '#8a5a3b', [0, 0.7, 0]),
    block([1.7, 1.2, 1.7], '#5fa052', [0, 1.9, 0]),
    block([1.1, 0.8, 1.1], '#6fb35f', [0, 2.8, 0]),
  );
}

export function lamp(placement: Placement = {}): THREE.Group {
  const bulb = sphere(0.2, '#fff3c4', [0, 3.05, 0]);
  Object.assign(bulb.material, { emissive: new THREE.Color('#ffdf8a'), emissiveIntensity: 0.9 });
  return assemble(
    'lamp',
    placement,
    tube(0.06, 2.9, '#3f434c', [0, 1.45, 0]),
    tube(0.18, 0.12, '#3f434c', [0, 0.06, 0]),
    bulb,
  );
}

export function phone({ color = '#23262d', ...placement }: Colored = {}): THREE.Group {
  const screen = block([0.17, 0.3, 0.01], '#8fd3ff', [0, 0, 0.022]);
  Object.assign(screen.material, { emissive: new THREE.Color('#4aa8e0'), emissiveIntensity: 0.6 });
  return assemble('phone', placement, block([0.2, 0.36, 0.035], color), screen);
}

export function paper({ text = '', ...placement }: Placement & { text?: string } = {}): THREE.Group {
  const writtenSide = writing(text, [0.46, 0.6], '#fffdf5', '#33363d');
  writtenSide.position.z = 0.012;
  return assemble('paper', placement, block([0.48, 0.62, 0.015], '#fffdf5'), writtenSide);
}

export function sign({ text = '', color = '#3c6e9f', ...placement }: Colored & { text?: string } = {}): THREE.Group {
  const board = writing(text, [1.5, 0.8], color, '#ffffff');
  board.position.set(0, 1.9, 0.05);
  return assemble(
    'sign',
    placement,
    tube(0.05, 1.6, '#8d929c', [0, 0.8, 0]),
    block([1.6, 0.9, 0.08], '#ffffff', [0, 1.9, 0]),
    board,
  );
}

export function box({
  size = [0.5, 0.5, 0.5], color, surface, accent, round, ...placement
}: Colored & { size?: Point; surface?: SurfaceName; accent?: string; round?: number } = {}): THREE.Group {
  const part = block(size, color ?? '#c9a06c', [0, size[1] / 2, 0], round);
  if (surface) {
    part.material = surfaceMaterial(surface, { color, accent });
    stretchToSize(part.geometry, surface);
  }
  return assemble('box', placement, part);
}

export function cylinder({
  radius = 0.25, height = 0.5, color = '#c9a06c', ...placement
}: Colored & { radius?: number; height?: number } = {}): THREE.Group {
  return assemble('cylinder', placement, tube(radius, height, color, [0, height / 2, 0]));
}

export function ball({
  radius = 0.25, color = '#e76f51', ...placement
}: Colored & { radius?: number } = {}): THREE.Group {
  return place(assemble('ball', {}, sphere(radius, color, [0, radius, 0])), placement);
}

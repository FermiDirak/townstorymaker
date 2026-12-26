import { BufferGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, TorusGeometry, type Mesh } from 'three';
import { blob, gather, paint, part, rod } from '../building/parts';

type Point = [number, number, number];

const RED = '#e2383a';
const WOOD = '#7a4a2c';
const RIBS = 8;

/** Cloth that depends on how far around and how far along you are. */
function cloth(around: number, along: number, pointAt: (turn: number, amount: number) => Point): BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let row = 0; row <= along; row += 1) {
    for (let column = 0; column < around; column += 1) positions.push(...pointAt((column / around) * Math.PI * 2, row / along));
  }
  for (let row = 0; row < along; row += 1) {
    for (let column = 0; column < around; column += 1) {
      const next = (column + 1) % around;
      const [a, b, c, d] = [row * around + column, row * around + next, (row + 1) * around + column, (row + 1) * around + next];
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const fabric = () => Object.assign(paint(RED, 0.5), { side: DoubleSide });

function crook(at: Point, isUpsideDown = false): Mesh[] {
  const wood = paint(WOOD, 0.4);
  const flip = isUpsideDown ? -1 : 1;
  return [
    part(new TorusGeometry(0.065, 0.024, 12, 24, Math.PI), wood, [at[0] + 0.065, at[1], at[2]], [isUpsideDown ? Math.PI : 0, 0, 0]),
    rod(0.024, 0.03, wood, [at[0] + 0.13, at[1] - flip * 0.02, at[2]]),
  ];
}

/** Rolled up. Stands on its tip, with the handle on top; 0.95 tall. */
export function closedUmbrella({ at = [0, 0, 0] as Point, tilt = 0 } = {}): Group {
  const folds = cloth(96, 26, (turn, amount) => {
    const belly = 0.028 + 0.075 * Math.sin(Math.min(1, amount * 1.12) * Math.PI * 0.62) ** 1.2 - 0.035 * Math.max(0, amount - 0.8) * 5;
    const radius = belly * (1 + 0.2 * Math.abs(Math.cos(turn * 4 + amount * 2.2)) - 0.1);
    return [Math.cos(turn) * radius, 0.07 + amount * 0.6, Math.sin(turn) * radius];
  });
  const group = gather('umbrella', [
    part(folds, fabric()),
    part(new CylinderGeometry(0.014, 0.006, 0.09, 12), paint('#d9b56a', 0.3), [0, 0.045, 0]),
    part(new TorusGeometry(0.098, 0.016, 10, 32), paint('#a92429', 0.5), [0, 0.43, 0], [Math.PI / 2, 0, 0]),
    blob([0.034, 0.034, 0.024], paint('#f4d9a0', 0.3), [0, 0.43, 0.115]),
    part(new CylinderGeometry(0.02, 0.02, 0.24, 14), paint(WOOD, 0.4), [0, 0.76, 0]),
    ...crook([0, 0.87, 0]),
  ], at);
  group.rotation.z = (tilt * Math.PI) / 180;
  return group;
}

/** Open. The origin is the grip, so it can be carried. */
export function openUmbrella({ at = [0, 0, 0] as Point, radius = 1 } = {}): Group {
  const height = radius * 0.52;
  const canopy = cloth(RIBS * 14, 18, (turn, amount) => {
    const between = Math.abs(Math.sin((turn * RIBS) / 2));
    const reach = radius * amount * (1 - 0.075 * between * amount ** 2);
    const y = height * Math.cos(amount * Math.PI * 0.47) - 0.05 * between * amount * (1 - amount) + 0.045 * between * amount ** 4;
    return [Math.cos(turn) * reach, y, Math.sin(turn) * reach];
  });
  const lift = 1.02;
  const parts: Mesh[] = [
    part(canopy, fabric(), [0, lift, 0]),
    part(new CylinderGeometry(0.02, 0.02, 1.62, 14), paint(WOOD, 0.4), [0, 0.72, 0]),
    part(new CylinderGeometry(0.008, 0.02, 0.15, 12), paint('#d9b56a', 0.3), [0, lift + height + 0.05, 0]),
    ...crook([0, -0.09, 0], true),
  ];
  for (let rib = 0; rib < RIBS; rib += 1) {
    const turn = (rib / RIBS) * Math.PI * 2;
    parts.push(blob([0.045, 0.045, 0.045], paint('#f4d9a0', 0.3), [Math.cos(turn) * radius, lift + height * Math.cos(Math.PI * 0.47) - 0.005, Math.sin(turn) * radius]));
  }
  return gather('umbrella', parts, at);
}

/** Rolled up, to lie across two hands. The origin is its middle; `standing` props it upright until it's picked up. */
export function heldUmbrella({ standingAt }: { standingAt?: Point } = {}): Group {
  const group = new Group();
  group.name = 'umbrella';
  const inner = closedUmbrella({ tilt: 90 });
  inner.position.set(0.47, 0.03, 0.05);
  group.add(inner);
  if (standingAt) {
    group.position.set(standingAt[0], standingAt[1] + 0.47, standingAt[2]);
    group.rotation.z = -Math.PI / 2;
  }
  return group;
}

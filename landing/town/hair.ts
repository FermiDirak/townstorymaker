import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import seededRandom from '@engine/seededRandom';

/** The head, as built by the engine: a cylinder that curves in at the top. Its origin is the neck. */
const RADIUS = 0.2075;
const HEIGHT = 0.415;
const ROUNDING = RADIUS / 2;
const FLAT = RADIUS - ROUNDING;
const CURVE = (ROUNDING * Math.PI) / 2;
const RINGS = 14;
const SIDES = 14;

/** Degrees around from the front (positive is their left), distance down from the crown, and height above the skin. */
type Spot = [around: number, down: number, lift: number];

interface Knot {
  point: THREE.Vector3;
  out: THREE.Vector3;
}

interface Lock {
  knots: Knot[];
  width: number;
  thickness: number;
  color: THREE.Color;
}

const downTo = (y: number) => FLAT + CURVE + (HEIGHT - ROUNDING - y);

function onHead([around, down, lift]: Spot): Knot {
  const angle = THREE.MathUtils.degToRad(around);
  let radius = down;
  let y = HEIGHT;
  let tilt = (down / FLAT) * 0.35;
  if (down > FLAT) {
    const turn = Math.min((down - FLAT) / ROUNDING, Math.PI / 2);
    radius = FLAT + Math.sin(turn) * ROUNDING;
    y = HEIGHT - ROUNDING + Math.cos(turn) * ROUNDING - Math.max(0, down - FLAT - CURVE);
    tilt = Math.max(0.35, turn);
  }
  // Hair stands a little higher on top, so the flat crown doesn't show.
  const dome = 0.03 * Math.max(0, 1 - (radius / RADIUS) ** 2);
  const out = new THREE.Vector3(Math.sin(angle) * Math.sin(tilt), Math.cos(tilt), Math.cos(angle) * Math.sin(tilt));
  const point = new THREE.Vector3(Math.sin(angle) * radius, y + dome, Math.cos(angle) * radius);
  return { point: point.addScaledVector(out, lift), out };
}

/** One tapered, grooved strand of hair. */
function strand({ knots, width, thickness, color }: Lock): THREE.BufferGeometry {
  const path = new THREE.CatmullRomCurve3(knots.map(({ point }) => point), false, 'centripetal');
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  for (let ring = 0; ring <= RINGS; ring += 1) {
    const along = ring / RINGS;
    const place = along * (knots.length - 1);
    const from = Math.min(Math.floor(place), knots.length - 2);
    const out = knots[from].out.clone().lerp(knots[from + 1].out, place - from).normalize();
    const point = path.getPoint(along);
    const across = path.getTangent(along).cross(out).normalize();
    const size = Math.min(1, 0.55 + along * 3) * Math.sqrt(Math.max(0.0004, 1 - along ** 3.2));
    for (let side = 0; side < SIDES; side += 1) {
      const angle = (side / SIDES) * Math.PI * 2;
      const groove = side % 2 === 0 ? 1 : 0.72;
      const spot = point.clone()
        .addScaledVector(across, Math.cos(angle) * width * size)
        .addScaledVector(out, Math.sin(angle) * thickness * size * groove);
      positions.push(spot.x, spot.y, spot.z);
      const light = (0.72 + 0.36 * Math.sin(Math.PI * Math.min(1, along * 1.15))) * (groove === 1 ? 1.04 : 0.88);
      colors.push(color.r * light, color.g * light, color.b * light);
    }
  }
  for (let ring = 0; ring < RINGS; ring += 1) {
    for (let side = 0; side < SIDES; side += 1) {
      const [a, b] = [ring * SIDES + side, ring * SIDES + ((side + 1) % SIDES)];
      indices.push(a, b, a + SIDES, b, b + SIDES, a + SIDES);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** The hair under the strands, so no skin shows between them. */
function scalp(color: THREE.Color, edge: (around: number) => number, start = () => 0, reach = 180): THREE.BufferGeometry {
  const [columns, rows] = [48, 12];
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  for (let column = 0; column <= columns; column += 1) {
    const around = -reach + (column / columns) * reach * 2;
    for (let row = 0; row <= rows; row += 1) {
      const { point } = onHead([around, THREE.MathUtils.lerp(start(), edge(around), row / rows), 0.007]);
      positions.push(point.x, point.y, point.z);
      colors.push(color.r * 0.62, color.g * 0.62, color.b * 0.62);
      if (column === columns || row === rows) continue;
      const at = column * (rows + 1) + row;
      indices.push(at, at + 1, at + rows + 1, at + 1, at + rows + 2, at + rows + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

class Hairdresser {
  readonly pieces: THREE.BufferGeometry[] = [];

  readonly random: () => number;

  readonly base: THREE.Color;

  constructor(color: string, seed: string) {
    this.base = new THREE.Color(color);
    this.random = seededRandom(seed);
  }

  jitter(amount: number): number {
    return (this.random() - 0.5) * 2 * amount;
  }

  tone(): THREE.Color {
    return this.base.clone().multiplyScalar(1 + this.jitter(0.16));
  }

  lock(spots: Spot[], width = 0.034, thickness = 0.016): void {
    this.join(spots.map(onHead), width, thickness);
  }

  join(knots: Knot[], width: number, thickness: number): void {
    this.pieces.push(strand({ knots, width, thickness, color: this.tone() }));
  }

  finish(name: string): THREE.Mesh {
    const geometry = mergeGeometries(this.pieces)!;
    this.pieces.forEach((piece) => piece.dispose());
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, side: THREE.DoubleSide }));
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
}

/** Where hair stops: high over the face, then down past the ears to the neck. */
function hairline(around: number, front = 0.33, ear = 0.2, neck = 0.08): number {
  const turn = Math.abs(THREE.MathUtils.euclideanModulo(around + 180, 360) - 180);
  if (turn < 52) return downTo(front);
  if (turn < 82) return downTo(THREE.MathUtils.mapLinear(turn, 52, 82, front, ear));
  return downTo(THREE.MathUtils.mapLinear(Math.min(turn, 130), 82, 130, ear, neck));
}

/** Parted on their left and combed across. */
export function sweptHair(color: string, { mess = 0, hasHat = false } = {}): THREE.Mesh {
  const hair = new Hairdresser(color, `swept${color}${mess}`);
  const rise = hasHat ? 0.3 : 1;
  hair.pieces.push(scalp(hair.base, (around) => hairline(around)));
  for (let around = 62; around <= 300; around += 11) {
    const end = hairline(around);
    [0, 1].forEach((layer) => {
      const turn = around + layer * 5.5 + hair.jitter(3 + mess * 8);
      hair.lock([
        [turn, 0.03, 0.012], [turn, 0.13, 0.024 * rise + 0.006], [turn + hair.jitter(4), 0.25, 0.018], [turn + hair.jitter(5 + mess * 12), end * (layer ? 0.86 : 1) + hair.jitter(0.012), 0.008 + mess * 0.012],
      ], 0.034, 0.014);
    });
  }
  for (let step = 0; step <= 13; step += 1) {
    const along = step / 13;
    const end = THREE.MathUtils.lerp(38, -98, along);
    const lift = (0.052 - along * 0.018) * rise + hair.jitter(0.006 + mess * 0.012);
    hair.lock([
      [58, THREE.MathUtils.lerp(0.2, 0.05, along), 0.012],
      [THREE.MathUtils.lerp(48, 20, along), THREE.MathUtils.lerp(0.175, 0.06, along), lift],
      [THREE.MathUtils.lerp(34, -62, along), 0.15, lift],
      [end + hair.jitter(3 + mess * 8), hairline(end, 0.325, 0.23) + hair.jitter(0.008 + mess * 0.02), 0.012 + mess * 0.02],
    ], 0.036, 0.017);
  }
  return hair.finish('hair');
}

/** Long and straight, with a fringe down to the eyebrows. */
export function longHair(color: string): THREE.Mesh {
  const hair = new Hairdresser(color, `long${color}`);
  hair.pieces.push(scalp(hair.base, (around) => (Math.abs(around) < 58 ? downTo(0.335) : downTo(0))));
  for (let around = 56; around <= 304; around += 7.5) {
    [0, 1].forEach((layer) => {
      const turn = around + layer * 3.5 + hair.jitter(2);
      hair.lock([
        [turn, 0.01, 0.014], [turn, 0.14, 0.032], [turn, downTo(0.2), 0.03 - layer * 0.01], [turn + hair.jitter(3), downTo(0.02), 0.034], [turn + hair.jitter(4), downTo(-0.13) + hair.jitter(0.025), 0.026],
      ], 0.032, 0.015);
    });
  }
  for (let around = -60; around <= 60; around += 9) {
    const turn = around + hair.jitter(2);
    hair.lock([
      [turn * 0.8, 0.01, 0.016], [turn, 0.13, 0.036], [turn, downTo(0.34), 0.03], [turn + hair.jitter(3), downTo(0.302 - Math.abs(turn) * 0.0004) + hair.jitter(0.006), 0.016],
    ], 0.032, 0.015);
  }
  return hair.finish('hair');
}

/** Combed up from the face into a bun. */
export function bunHair(color: string): THREE.Mesh {
  const hair = new Hairdresser(color, `bun${color}`);
  const bun = new THREE.Vector3(0, 0.5, -0.045);
  const size = 0.088;
  hair.pieces.push(scalp(hair.base, (around) => hairline(around, 0.335, 0.21, 0.1)));
  for (let around = -180; around < 180; around += 9) {
    const turn = around + hair.jitter(2);
    const end = onHead([turn, 0.02, 0.03]);
    end.point.lerp(bun, 0.35);
    hair.join([
      onHead([turn, hairline(turn, 0.33, 0.205, 0.095), 0.004]), onHead([turn, 0.24, 0.018]), onHead([turn, 0.12, 0.028]), end,
    ], 0.034, 0.015);
  }
  for (let loop = 0; loop < 12; loop += 1) {
    const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(hair.jitter(1.1), loop * 0.9, hair.jitter(1.1)));
    const knots = Array.from({ length: 6 }, (_, step) => {
      const angle = (step / 5) * Math.PI * 1.5;
      const out = new THREE.Vector3(Math.cos(angle), 0.35 - step * 0.12, Math.sin(angle)).normalize().applyQuaternion(tilt);
      return { point: out.clone().multiplyScalar(size).add(bun), out };
    });
    hair.join(knots, 0.032, 0.018);
  }
  const core = new THREE.SphereGeometry(size, 18, 12).translate(bun.x, bun.y, bun.z);
  core.deleteAttribute('uv');
  const shade = hair.base.clone().multiplyScalar(0.62);
  core.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: core.attributes.position.count }, () => shade.toArray()).flat(), 3));
  hair.pieces.push(core);
  return hair.finish('hair');
}

/** A round head of small, tight curls. */
export function curlyHair(color: string): THREE.Mesh {
  const hair = new Hairdresser(color, `curls${color}`);
  hair.pieces.push(scalp(hair.base, (around) => hairline(around, 0.34, 0.22, 0.12)));
  const curls = 150;
  for (let index = 0; index < curls; index += 1) {
    const around = (index * 137.5) % 360;
    const down = Math.sqrt((index + 0.5) / curls) * hairline(around, 0.335, 0.225, 0.13);
    const { point, out } = onHead([around, down, 0.03 + hair.random() * 0.026]);
    const side = new THREE.Vector3(hair.jitter(1), hair.jitter(1), hair.jitter(1)).cross(out).normalize();
    const up = out.clone().cross(side);
    const radius = 0.026 + hair.random() * 0.012;
    const knots = Array.from({ length: 7 }, (_, step) => {
      const angle = (step / 6) * Math.PI * 2.5;
      const spin = side.clone().multiplyScalar(Math.cos(angle)).addScaledVector(up, Math.sin(angle));
      return { point: point.clone().addScaledVector(spin, radius * (1 - step * 0.07)).addScaledVector(out, step * 0.004 - 0.01), out: spin.addScaledVector(out, 0.6).normalize() };
    });
    hair.join(knots, 0.015, 0.015);
  }
  return hair.finish('hair');
}

/** A full beard, joined to a moustache that leaves the mouth clear. */
export function fullBeard(color: string): THREE.Mesh {
  const hair = new Hairdresser(color, `beard${color}`);
  const top = (around: number) => (Math.abs(around) < 40 ? 0.098 : THREE.MathUtils.mapLinear(Math.min(Math.abs(around), 98), 40, 98, 0.12, 0.26));
  [0, 1].forEach((layer) => {
    for (let around = -98; around <= 98; around += 7) {
      const turn = around + hair.jitter(2);
      const start = top(turn) - layer * 0.045;
      const end = Math.min(start - 0.05, THREE.MathUtils.mapLinear(Math.abs(turn), 0, 98, -0.045, 0.06)) + hair.jitter(0.008);
      hair.lock([
        [turn, downTo(start), 0.004], [turn * 0.98, downTo(start * 0.6 + end * 0.4), 0.02 + layer * 0.006], [turn * 0.88, downTo(end), 0.012],
      ], 0.026, 0.014);
    }
  });
  whiskers(hair, 0.176, 0.128, 44, 0.013);
  return hair.finish('beard');
}

function whiskers(hair: Hairdresser, middle: number, tip: number, reach: number, width: number): void {
  [-1, 1].forEach((side) => [0, 1, 2].forEach((layer) => hair.lock([
    [side * 2, downTo(middle - layer * 0.007), 0.008],
    [side * reach * 0.45, downTo(middle + 0.006 - layer * 0.009), 0.024],
    [side * reach * 0.8, downTo((middle + tip) / 2 - layer * 0.007), 0.017],
    [side * (reach + layer * 2), downTo(tip - layer * 0.006), 0.009],
  ], width, 0.012)));
}

/** Big and white, for someone in charge. */
export function grandMoustache(color: string): THREE.Mesh {
  const hair = new Hairdresser(color, `moustache${color}`);
  whiskers(hair, 0.182, 0.158, 38, 0.02);
  return hair.finish('moustache');
}

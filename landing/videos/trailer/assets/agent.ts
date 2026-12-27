import {
  CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, MeshStandardMaterial, Shape, SphereGeometry, TorusGeometry, Vector2, type Material, type Mesh,
} from 'three';
import { box } from 'townstorymaker';
import { blob, gather, light, paint, part } from '../building/parts';

type Point = [number, number, number];

/** How an arm is held, in degrees. All zeros hangs straight down. */
interface Arm {
  /** Away from the body. 180 is straight up. */
  out?: number;
  forward?: number;
  bend?: number;
}

interface Move {
  left?: Arm;
  right?: Arm;
  /** Head turns in degrees: down, to its left, and over to one side. */
  nod?: number;
  look?: number;
  tilt?: number;
  isHappy?: boolean;
  isBlinking?: boolean;
}

export type Agent = Group & { move: (move: Move) => void };

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Goes smoothly from 0 to 1, starting at `start`. */
export function ease(time: number, start: number, length = 0.25): number {
  const t = Math.min(1, Math.max(0, (time - start) / length));
  return t * t * (3 - 2 * t);
}

/** A flat plate with round corners, centered on `at`. */
function plate(width: number, height: number, depth: number, round: number, material: Material, at: Point): Mesh {
  const [x, y] = [width / 2, height / 2];
  const shape = new Shape();
  shape.moveTo(-x + round, -y);
  shape.lineTo(x - round, -y).absarc(x - round, -y + round, round, -Math.PI / 2, 0, false);
  shape.lineTo(x, y - round).absarc(x - round, y - round, round, 0, Math.PI / 2, false);
  shape.lineTo(-x + round, y).absarc(-x + round, y - round, round, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + round).absarc(-x + round, -y + round, round, Math.PI, Math.PI * 1.5, false);
  const soft = depth * 0.35;
  const geometry = new ExtrudeGeometry(shape, { depth: depth - soft * 2, bevelSize: soft, bevelThickness: soft, bevelOffset: -soft, bevelSegments: 4, curveSegments: 14 });
  geometry.translate(0, 0, -depth / 2 + soft);
  return part(geometry, material, at);
}

/** A round shape turned on a lathe, from [radius, height] pairs, top first. */
const turned = (points: [number, number][], material: Material, at: Point) =>
  part(new LatheGeometry(points.map(([radius, height]) => new Vector2(radius, height)).reverse(), 32), material, at);

/** The coding agent: a small, square, very keen robot. */
export function agent({ at = [0, 0, 0] as Point, turn = 0 } = {}): Agent {
  const shell = '#f3efe4';
  const cream = new MeshStandardMaterial({ color: shell, roughness: 0.35 });
  const red = new MeshStandardMaterial({ color: '#dc3a2e', roughness: 0.35 });
  const dark = paint('#3b3f48', 0.55);
  const steel = new MeshStandardMaterial({ color: '#a9adb5', roughness: 0.35, metalness: 0.4 });
  const glass = new MeshStandardMaterial({ color: '#12151c', roughness: 0.15 });
  const glow = light('#62f0cd', 0.9);

  /** Rubber hose: a stack of soft rings. */
  const hose = (radius: number, length: number, top: number) => {
    const count = Math.round(length / 0.035);
    return Array.from({ length: count }, (_, index) =>
      part(new TorusGeometry(radius * 0.72, radius * 0.42, 10, 24), dark, [0, top - (index + 0.5) * (length / count), 0], [Math.PI / 2, 0, 0]));
  };

  const makeArm = (side: 1 | -1) => {
    const forearm = gather('forearm', [
      ...hose(0.05, 0.08, 0),
      turned([[0, 0], [0.062, 0], [0.075, -0.015], [0.092, -0.14], [0.086, -0.158], [0, -0.158]], red, [0, -0.065, 0]),
      part(new TorusGeometry(0.084, 0.012, 10, 32), cream, [0, -0.2, 0], [Math.PI / 2, 0, 0]),
      blob([0.13, 0.12, 0.13], cream, [0, -0.255, 0]),
      blob([0.055, 0.12, 0.065], cream, [side * 0.035, -0.32, 0.028]),
      blob([0.055, 0.12, 0.065], cream, [side * 0.035, -0.32, -0.032]),
      blob([0.055, 0.1, 0.06], cream, [side * -0.052, -0.295, 0.01], [0, 0, side * -0.45]),
    ], [0, -0.12, 0]);
    const arm = gather('arm', [part(new SphereGeometry(0.082, 28, 20), red), ...hose(0.05, 0.1, -0.035), forearm], [side * 0.335, 0.63, 0]);
    return { arm, forearm, side };
  };
  const [left, right] = [makeArm(1), makeArm(-1)];

  const boot = (x: number) => gather('leg', [
    ...hose(0.062, 0.13, 0.31),
    box({ size: [0.23, 0.15, 0.31], color: '#dc3a2e', round: 0.07, at: [0, 0.035, 0.025] }) as unknown as Mesh,
    box({ size: [0.25, 0.05, 0.33], color: '#3b3f48', round: 0.022, at: [0, 0, 0.025] }) as unknown as Mesh,
  ], [x, 0, 0]);

  const body = gather('body', [
    box({ size: [0.6, 0.46, 0.44], color: shell, round: 0.13, at: [0, 0.27, 0] }) as unknown as Mesh,
    plate(0.36, 0.23, 0.03, 0.05, steel, [0, 0.52, 0.222]),
    plate(0.325, 0.195, 0.03, 0.04, dark, [0, 0.52, 0.23]),
    // A tiny screen of code, a dial and two buttons.
    ...[[0.1, 0.045, -0.085], [0.13, 0.01, -0.07], [0.075, -0.025, -0.0975]].map(([width, y, x]) => plate(width!, 0.017, 0.012, 0.007, glow, [x!, 0.52 + y!, 0.248])),
    part(new CylinderGeometry(0.036, 0.036, 0.025, 24), cream, [0.095, 0.55, 0.25], [Math.PI / 2, 0, 0]),
    plate(0.01, 0.03, 0.01, 0.004, red, [0.095, 0.56, 0.265]),
    blob([0.034, 0.034, 0.02], red, [0.07, 0.475, 0.247]),
    blob([0.034, 0.034, 0.02], paint('#ffcf3f', 0.4), [0.12, 0.475, 0.247]),
  ]);

  const openEyes = gather('open eyes', [-0.155, 0.155].flatMap((x) => [
    plate(0.105, 0.17, 0.02, 0.05, glow, [x, 0.335, 0.338]),
    blob([0.034, 0.042, 0.012], light('#ffffff', 1), [x + 0.02, 0.38, 0.35]),
  ]));
  const arc = (width: number, thick: number, position: Point, turnBy: number, sweep = Math.PI) =>
    part(new TorusGeometry(width / 2, thick, 12, 32, sweep), glow, position, [0, 0, turnBy]);
  const happyEyes = gather('happy eyes', [-0.155, 0.155].map((x) => arc(0.12, 0.018, [x, 0.31, 0.34], 0)));
  const smile = arc(0.13, 0.012, [0, 0.235, 0.34], Math.PI * 1.15, Math.PI * 0.7);
  const grin = gather('grin', [part(new CylinderGeometry(0.075, 0.075, 0.016, 32, 1, false, -Math.PI / 2, Math.PI), glow, [0, 0.24, 0.338], [Math.PI / 2, 0, 0])]);

  const ear = (side: 1 | -1) => [
    part(new CylinderGeometry(0.125, 0.125, 0.05, 36), dark, [side * 0.435, 0.29, 0], [0, 0, Math.PI / 2]),
    part(new CylinderGeometry(0.095, 0.108, 0.06, 36), red, [side * 0.475, 0.29, 0], [0, 0, side * -Math.PI / 2]),
    blob([0.03, 0.07, 0.07], cream, [side * 0.507, 0.29, 0]),
  ];
  const blush = light('#ff8f86', 0.35);
  const head = gather('head', [
    box({ size: [0.86, 0.58, 0.58], color: shell, round: 0.17, at: [0, 0, 0] }) as unknown as Mesh,
    plate(0.73, 0.45, 0.09, 0.14, steel, [0, 0.29, 0.268]),
    plate(0.69, 0.41, 0.09, 0.125, glass, [0, 0.29, 0.285]),
    openEyes, happyEyes, smile, grin,
    blob([0.075, 0.04, 0.012], blush, [-0.25, 0.225, 0.332]), blob([0.075, 0.04, 0.012], blush, [0.25, 0.225, 0.332]),
    ...ear(1), ...ear(-1),
    turned([[0, 0.05], [0.035, 0.045], [0.075, 0.01], [0.085, -0.02]], red, [0, 0.585, 0]),
    part(new CylinderGeometry(0.014, 0.018, 0.17, 16), steel, [0, 0.7, 0]),
    part(new SphereGeometry(0.062, 28, 20), light('#ff4b3a', 0.45), [0, 0.81, 0]),
  ], [0, 0.785, 0]);

  const group = gather('agent', [boot(-0.155), boot(0.155), body, gather('neck', hose(0.1, 0.1, 0.81)), left.arm, right.arm, head], at, turn);
  const holdArm = ({ arm, forearm, side }: typeof left, { out = 12, forward = 0, bend = 18 }: Arm = {}) => {
    arm.rotation.set(radians(-forward), 0, side * radians(out));
    forearm.rotation.set(radians(-bend), 0, 0);
  };
  const move = ({ left: l, right: r, nod = 0, look = 0, tilt = 0, isHappy = false, isBlinking = false }: Move) => {
    holdArm(left, l);
    holdArm(right, r);
    head.rotation.set(radians(nod), radians(look), radians(tilt));
    openEyes.visible = !isHappy;
    openEyes.scale.y = isBlinking ? 0.12 : 1;
    openEyes.position.y = isBlinking ? 0.335 * 0.88 : 0;
    happyEyes.visible = isHappy;
    smile.visible = !isHappy;
    grin.visible = isHappy;
  };
  move({});
  return Object.assign(group, { move });
}

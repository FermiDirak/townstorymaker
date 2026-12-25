import type { PoseName } from '../../../shared/catalog';

type Arm = [raise: number, out: number];

export interface Pose {
  leftArm: Arm;
  rightArm: Arm;
  leftLeg: number;
  rightLeg: number;
  lean: number;
  nod: number;
  tilt: number;
}

const STANDING: Pose = {
  leftArm: [0, 5], rightArm: [0, 5], leftLeg: 0, rightLeg: 0, lean: 0, nod: 0, tilt: 0,
};

const POSES: Record<PoseName, Partial<Pose>> = {
  stand: {},
  sit: {
    leftLeg: 88, rightLeg: 88, leftArm: [28, 4], rightArm: [28, 4],
  },
  wave: { rightArm: [0, 155], tilt: 5 },
  point: { rightArm: [88, 0] },
  handsUp: { leftArm: [0, 160], rightArm: [0, 160], nod: -8 },
  crossArms: { leftArm: [68, -38], rightArm: [76, -38] },
  shrug: { leftArm: [35, 48], rightArm: [35, 48], tilt: 8 },
  think: {
    rightArm: [104, -20], leftArm: [52, -40], nod: 6, tilt: 6,
  },
  hold: { leftArm: [56, -6], rightArm: [56, -6] },
  facepalm: { rightArm: [142, -26], nod: 18 },
  slump: {
    leftArm: [12, 2], rightArm: [12, 2], lean: 12, nod: 28,
  },
  present: { rightArm: [30, 72], tilt: -4 },
};

const PARTS: (keyof Pose)[] = [
  'leftArm', 'rightArm', 'leftLeg', 'rightLeg', 'lean', 'nod', 'tilt',
];

export const posesByName: Record<string, Pose> = Object.fromEntries(
  Object.entries(POSES).map(([name, pose]) => [name, { ...STANDING, ...pose }]),
);

export function mixPoses(from: Pose, to: Pose, amount: number): Pose {
  const mixed = { ...from };
  PARTS.forEach((part) => {
    const start = from[part];
    const end = to[part];
    if (Array.isArray(start) && Array.isArray(end)) {
      Object.assign(mixed, { [part]: start.map((value, axis) => value + (end[axis] - value) * amount) });
    } else if (typeof start === 'number' && typeof end === 'number') {
      Object.assign(mixed, { [part]: start + (end - start) * amount });
    }
  });
  return mixed;
}

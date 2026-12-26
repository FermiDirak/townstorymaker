import * as THREE from 'three';
import type { FaceName, PoseName } from '../../../shared/catalog';
import classicFace, { isPicture, loadFaces, type FaceImages } from './classic/classicFace';
import { faceSheet, headShape } from './classic/classicHead';
import { clothedBox, lowerClothes, upperClothes } from './classic/clothes';
import { wearable, type Wearable } from './classic/wearable';
import {
  clamp, mix, progress, smooth, snap,
} from './easing';
import faceTexture, { FACES } from './faceTexture';
import named from './named';
import { mixPoses, posesByName, type Pose } from './poses';
import seededRandom from './seededRandom';
import {
  block, material, place, tube, type Placement, type Point,
} from './shapes';

const MAX_HEAD_TURN = 0.65;

export type HairStyle = 'short' | 'messy' | 'long' | 'bun' | 'curls' | 'bald';
export type HatStyle = 'cap' | 'beanie' | 'topHat';
export type CharacterStyle = 'block' | 'classic';
export type Hand = 'left' | 'right' | 'both';

export interface CharacterLook extends Placement {
  name?: string;
  skin?: string;
  hair?: string;
  hairStyle?: HairStyle;
  shirt?: string;
  sleeves?: string;
  pants?: string;
  shoes?: string;
  hat?: string;
  hatStyle?: HatStyle;
  glasses?: string;
  moustache?: string;
  beard?: string;
  height?: number;
  /** `block` is plain cubes. `classic` has a round head, and clothes, hair and hats from files. */
  style?: CharacterStyle;
  /** Pictures on the usual 585 x 559 shirt and pants templates. */
  shirtImage?: string;
  pantsImage?: string;
  /** Hair, hats, glasses and beards for `classic` people. */
  wears?: Wearable[];
  /** Pictures to use instead of some of the built-in `classic` faces. */
  faceImages?: FaceImages;
}

interface Transition {
  at?: number;
  over?: number;
}

interface During {
  start?: number;
  end?: number;
}

interface Key<T> {
  value: T;
  at: number;
  over: number;
}

interface Reach {
  target: THREE.Object3D;
  hand: Hand;
  at: number;
  over: number;
  until: number;
}

interface Carry {
  object: THREE.Object3D;
  hand: Hand;
  at: number;
  until: number;
  tilt: number | null;
}

interface Walk {
  to: THREE.Vector3;
  start: number;
  end: number;
  isWalking: boolean;
}

type HeadLook =
  & Required<Pick<CharacterLook, 'skin' | 'hair' | 'hairStyle' | 'hatStyle'>>
  & Pick<CharacterLook, 'hat' | 'glasses' | 'moustache' | 'beard'>;

export const BODY_HEIGHT = 1.8;
const LEG = 0.62;
const TORSO = 0.66;
const HEAD = 0.52;
const ARM = 0.64;

interface Proportions {
  leg: number;
  torso: number;
  head: number;
  seatLift: number;
}

const PROPORTIONS: Record<CharacterStyle, Proportions> = {
  block: {
    leg: LEG, torso: TORSO, head: HEAD, seatLift: 0.13,
  },
  classic: {
    leg: 0.692, torso: 0.692, head: 0.415, seatLift: 0.173,
  },
};
/** Half as wide as the torso, like every classic limb. */
const LIMB = 0.346;
const STEPS_PER_SECOND = 2.2;
const RESTING_ARM_DEGREES = 30;
const CARRY_SECONDS = 0.2;
const DOWN = new THREE.Vector3(0, -1, 0);
const HAIR_STYLES: Record<HairStyle, (color: string) => THREE.Object3D[]> = {
  short: (color) => [
    block([0.58, 0.16, 0.58], color, [0, 0.5, -0.01]), block([0.58, 0.3, 0.14], color, [0, 0.34, -0.24]),
  ],
  messy: (color) => [
    block([0.6, 0.16, 0.6], color, [0, 0.5, 0]),
    block([0.6, 0.32, 0.14], color, [0, 0.34, -0.24]),
    ...([[-0.18, 12], [0.02, -14], [0.2, 10]] as const).map(([x, angle]) => {
      const tuft = block([0.2, 0.16, 0.24], color, [x, 0.6, 0.12]);
      tuft.rotation.z = THREE.MathUtils.degToRad(angle);
      return tuft;
    }),
  ],
  long: (color) => [
    block([0.6, 0.16, 0.6], color, [0, 0.5, 0]),
    block([0.62, 0.72, 0.16], color, [0, 0.14, -0.26]),
    block([0.09, 0.56, 0.4], color, [-0.29, 0.22, -0.1]),
    block([0.09, 0.56, 0.4], color, [0.29, 0.22, -0.1]),
  ],
  bun: (color) => [
    block([0.58, 0.16, 0.58], color, [0, 0.5, 0]),
    block([0.58, 0.32, 0.14], color, [0, 0.34, -0.24]),
    block([0.24, 0.16, 0.24], color, [0, 0.62, -0.16]),
  ],
  curls: (color) => [-0.22, 0, 0.22].flatMap((x) => [-0.22, 0, 0.2].map((z) => (
    block([0.25, 0.22, 0.25], color, [x, 0.53 + (x === 0 ? 0.04 : 0), z])
  ))).concat([-0.27, 0.27].map((x) => block([0.12, 0.26, 0.34], color, [x, 0.36, -0.1]))),
  bald: () => [],
};
const HAT_STYLES: Record<HatStyle, (color: string) => THREE.Object3D[]> = {
  cap: (color) => [
    block([0.62, 0.2, 0.62], color, [0, 0.55, 0]), block([0.5, 0.05, 0.3], color, [0, 0.48, 0.42]),
  ],
  beanie: (color) => [
    block([0.62, 0.3, 0.62], color, [0, 0.56, 0]), block([0.66, 0.1, 0.66], color, [0, 0.44, 0]),
  ],
  topHat: (color) => [tube(0.42, 0.05, color, [0, 0.56, 0]), tube(0.28, 0.44, color, [0, 0.8, 0])],
};

function latest<T>(keys: Key<T>[], time: number): T | undefined {
  return keys.filter(({ at }) => at <= time).at(-1)?.value;
}

function insert<T extends { at: number }>(keys: T[], key: T): void {
  keys.push(key);
  keys.sort((left, right) => left.at - right.at);
}

function shortestTurn(from: number, to: number): number {
  return THREE.MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI;
}

export default class Character extends THREE.Group {
  readonly head = new THREE.Group();

  readonly leftHand = new THREE.Group();

  readonly rightHand = new THREE.Group();

  readonly carries: Carry[] = [];

  private readonly body = new THREE.Group();

  private readonly leftShoulder = new THREE.Group();

  private readonly rightShoulder = new THREE.Group();

  private readonly leftHip = new THREE.Group();

  private readonly rightHip = new THREE.Group();

  private readonly faceMaterial: THREE.MeshStandardMaterial;

  private readonly proportions: Proportions;

  private readonly classicFaces: FaceImages | null = null;

  private readonly poseKeys: Key<Pose>[] = [];

  private readonly faceKeys: Key<string>[] = [];

  private readonly turnKeys: Key<number | THREE.Object3D>[] = [];

  private readonly lookKeys: Key<THREE.Object3D | null>[] = [];

  private readonly walks: Walk[] = [];

  private readonly reaches: Reach[] = [];

  private readonly talks: { start: number; end: number }[] = [];

  private readonly jumps: { at: number; height: number }[] = [];

  private readonly blinkOffset: number;

  private home: { position: THREE.Vector3; angle: number } | null = null;

  constructor(look: CharacterLook = {}) {
    super();
    const {
      name = 'character', skin = '#f2c49b', hair = '#4a2f23', hairStyle = 'short', shirt = '#e0564f',
      sleeves = shirt, pants = '#3d5a80', shoes = '#30333b', hat, hatStyle = 'cap',
      glasses, moustache, beard, height = BODY_HEIGHT, style = 'block', faceImages = {},
    } = look;
    this.name = name;
    this.proportions = named('style', PROPORTIONS, style);
    this.blinkOffset = seededRandom(name + shirt + hair)() * 3;
    this.faceMaterial = new THREE.MeshStandardMaterial({
      map: faceTexture('neutral', false, 0), transparent: true, roughness: 0.8,
    });
    this.add(this.body);
    this.body.position.y = this.proportions.leg;
    if (style === 'classic') {
      this.classicFaces = faceImages;
      loadFaces(faceImages);
      this.buildClassic(look, skin);
    } else {
      this.body.add(block([0.62, TORSO, 0.34], shirt, [0, TORSO / 2, 0]));
      this.buildHead({
        skin,
        hair,
        hairStyle: hat && hairStyle !== 'long' ? 'short' : hairStyle,
        hat,
        hatStyle,
        glasses,
        moustache,
        beard,
      });
      this.buildArm(this.leftShoulder, this.leftHand, 0.42, sleeves, skin);
      this.buildArm(this.rightShoulder, this.rightHand, -0.42, sleeves, skin);
      this.buildLeg(this.leftHip, 0.155, pants, shoes);
      this.buildLeg(this.rightHip, -0.155, pants, shoes);
    }
    this.scale.setScalar(height / BODY_HEIGHT);
    place(this, look);
  }

  private buildClassic({ shirtImage, pantsImage, wears = [] }: CharacterLook, skin: string): void {
    const { leg, torso } = this.proportions;
    const upper = upperClothes(skin, shirtImage, pantsImage);
    const lower = lowerClothes(skin, pantsImage);
    this.body.add(clothedBox([LIMB * 2, torso, LIMB], 'torso', upper, [0, torso / 2, 0]), this.head);
    this.head.position.y = torso;
    this.head.add(headShape(material(skin)), faceSheet(this.faceMaterial), ...wears.flatMap(wearable));
    ([
      [1, 'leftLimb', this.leftShoulder, this.leftHand, this.leftHip],
      [-1, 'rightLimb', this.rightShoulder, this.rightHand, this.rightHip],
    ] as const).forEach(([side, part, shoulder, hand, hip]) => {
      shoulder.position.set(side * LIMB * 1.5, torso - LIMB / 2, 0);
      shoulder.add(clothedBox([LIMB, torso, LIMB], part, upper, [0, (LIMB - torso) / 2, 0]), hand);
      hand.position.set(0, LIMB / 2 - torso + 0.02, 0.02);
      this.body.add(shoulder);
      hip.position.set((side * LIMB) / 2, leg, 0);
      hip.add(clothedBox([LIMB, leg, LIMB], part, lower, [0, -leg / 2, 0]));
      this.add(hip);
    });
  }

  private buildHead({
    skin, hair, hairStyle, hat, hatStyle, glasses, moustache, beard,
  }: HeadLook): void {
    this.head.position.y = TORSO;
    this.body.add(this.head);
    this.head.add(block([HEAD, HEAD, HEAD], skin, [0, HEAD / 2, 0]));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), this.faceMaterial);
    face.position.set(0, HEAD / 2, HEAD / 2 + 0.004);
    this.head.add(face);
    this.head.add(...named('hairStyle', HAIR_STYLES, hairStyle)(hair));
    if (hat) this.head.add(...named('hatStyle', HAT_STYLES, hatStyle)(hat));
    if (glasses) {
      const rims = [-0.1, 0.1].map((x) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 24), material(glasses));
        rim.position.set(x, 0.3, HEAD / 2 + 0.03);
        return rim;
      });
      this.head.add(...rims, block([0.06, 0.02, 0.02], glasses, [0, 0.3, HEAD / 2 + 0.03]));
    }
    if (moustache) this.head.add(block([0.26, 0.06, 0.05], moustache, [0, 0.18, HEAD / 2 + 0.02]));
    if (beard) this.head.add(block([0.54, 0.12, 0.1], beard, [0, 0.03, HEAD / 2 - 0.02]));
  }

  private buildArm(
    shoulder: THREE.Group, hand: THREE.Group, x: number, sleeve: string, skin: string,
  ): void {
    shoulder.position.set(x, TORSO - 0.06, 0);
    shoulder.add(block([0.2, ARM - 0.14, 0.24], sleeve, [0, -(ARM - 0.14) / 2 + 0.06, 0]));
    shoulder.add(block([0.18, 0.16, 0.22], skin, [0, -ARM + 0.14, 0]));
    hand.position.set(0, -ARM + 0.08, 0.02);
    shoulder.add(hand);
    this.body.add(shoulder);
  }

  private buildLeg(hip: THREE.Group, x: number, pants: string, shoes: string): void {
    hip.position.set(x, LEG, 0);
    hip.add(block([0.29, LEG - 0.1, 0.3], pants, [0, -(LEG - 0.1) / 2, 0]));
    hip.add(block([0.3, 0.12, 0.36], shoes, [0, -LEG + 0.06, 0.03]));
    this.add(hip);
  }

  pose(name: PoseName, { at = 0, over = 0.25 }: Transition = {}): this {
    insert(this.poseKeys, { value: named('pose', posesByName, name), at, over });
    return this;
  }

  /** An expression, or for `classic` people an imported picture. */
  face(name: FaceName | (string & {}), { at = 0 }: Pick<Transition, 'at'> = {}): this {
    if (this.classicFaces && isPicture(name)) classicFace(name, false, this.classicFaces);
    else named('face', FACES, name);
    insert(this.faceKeys, { value: name, at, over: 0 });
    return this;
  }

  talk({ start = 0, end = Infinity }: During = {}): this {
    this.talks.push({ start, end });
    return this;
  }

  turnTo(target: number | THREE.Object3D, { at = 0, over = 0.3 }: Transition = {}): this {
    const value = typeof target === 'number' ? THREE.MathUtils.degToRad(target) : target;
    insert(this.turnKeys, { value, at, over });
    return this;
  }

  lookTo(target: THREE.Object3D | Point | null, { at = 0, over = 0.25 }: Transition = {}): this {
    let value: THREE.Object3D | null;
    if (target instanceof Character) value = target.head;
    else if (Array.isArray(target)) value = place(new THREE.Object3D(), { at: target });
    else if (target === null || target?.isObject3D) value = target;
    else throw new Error('lookTo() needs a person, a thing, [x, y, z] or null.');
    insert(this.lookKeys, { value, at, over });
    return this;
  }

  walkTo([x, y, z]: Point, { start = 0, end = start + 1 }: During = {}): this {
    this.walks.push({
      to: new THREE.Vector3(x, y, z), start, end, isWalking: true,
    });
    this.walks.sort((left, right) => left.start - right.start);
    return this;
  }

  sitOn(furniture: THREE.Object3D, { at = 0, over = at === 0 ? 0 : 0.25 }: Transition = {}): this {
    const seat = furniture.getObjectByName('seat');
    if (!seat) throw new Error(`Can't sit on "${furniture.name}": it has no seat. Use chair(), bench() or bed().`);
    let top: THREE.Object3D = furniture;
    while (top.parent) top = top.parent;
    top.updateMatrixWorld(true);
    const to = seat.getWorldPosition(new THREE.Vector3());
    to.y += (this.proportions.seatLift - this.proportions.leg) * this.scale.y;
    const facing = new THREE.Euler().setFromQuaternion(seat.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y;
    this.walks.push({
      to, start: at, end: at + over, isWalking: false,
    });
    insert(this.turnKeys, { value: facing, at, over });
    return this.pose('sit', { at, over });
  }

  jump({ at = 0, height = 0.4 }: { at?: number; height?: number } = {}): this {
    this.jumps.push({ at, height });
    return this;
  }

  reachTo(target: THREE.Object3D, {
    at = 0, over = 0.25, until = Infinity, hand = 'right',
  }: Transition & { until?: number; hand?: Hand } = {}): this {
    this.reaches.push({
      target, hand, at, over, until,
    });
    return this;
  }

  carry(object: THREE.Object3D, {
    at = 0, until = Infinity, hand = 'right', tilt,
  }: { at?: number; until?: number; hand?: Hand; tilt?: number } = {}): this {
    this.carries.push({
      object, hand, at, until, tilt: tilt ?? null,
    });
    return this;
  }

  evaluate(time: number): void {
    this.home ??= { position: this.position.clone(), angle: this.rotation.y };
    const stride = this.evaluatePosition(time);
    this.evaluateTurn(time);
    this.evaluatePose(time, stride);
    this.evaluateFace(time);
    this.updateMatrixWorld(true);
    this.evaluateLook(time);
    this.evaluateReaches(time);
    this.updateMatrixWorld(true);
  }

  carryPoint(hand: Hand): THREE.Vector3 {
    const left = this.leftHand.getWorldPosition(new THREE.Vector3());
    const right = this.rightHand.getWorldPosition(new THREE.Vector3());
    if (hand === 'both') return left.add(right).multiplyScalar(0.5);
    return hand === 'left' ? left : right;
  }

  private evaluatePosition(time: number): number {
    const { position } = this.home!;
    this.position.copy(position);
    let stride = 0;
    this.walks.forEach(({
      to, start, end, isWalking,
    }) => {
      if (time < start) return;
      const amount = progress(time, start, end - start);
      this.position.lerp(to, isWalking ? amount : smooth(amount));
      if (isWalking && amount < 1) stride = Math.sin((time - start) * STEPS_PER_SECOND * Math.PI * 2);
    });
    this.jumps.forEach(({ at, height }) => {
      const amount = (time - at) / 0.45;
      if (amount > 0 && amount < 1) this.position.y += 4 * height * amount * (1 - amount);
    });
    return stride;
  }

  private evaluateTurn(time: number): void {
    let { angle } = this.home!;
    let origin = this.home!.position;
    const walkTurns = this.walks.filter(({ isWalking }) => isWalking).map(({ to, start }) => {
      const value = Math.atan2(to.x - origin.x, to.z - origin.z);
      origin = to;
      return { value, at: start, over: 0.2 };
    });
    [...walkTurns, ...this.turnKeys].sort((left, right) => left.at - right.at).forEach((key) => {
      if (time < key.at) return;
      const to = typeof key.value === 'number' ? key.value : this.angleTowards(key.value);
      angle += shortestTurn(angle, to) * smooth(progress(time, key.at, key.over));
    });
    this.rotation.y = angle;
  }

  private angleTowards(target: THREE.Object3D): number {
    const position = target.getWorldPosition(new THREE.Vector3());
    return Math.atan2(position.x - this.position.x, position.z - this.position.z);
  }

  private evaluatePose(time: number, stride: number): void {
    let pose = posesByName.stand;
    this.poseKeys.forEach(({ value, at, over }) => {
      if (time < at) return;
      pose = mixPoses(pose, value, at === 0 ? 1 : snap(progress(time, at, over)));
    });
    pose = this.raiseCarryingArms(pose, time);
    const radians = THREE.MathUtils.degToRad;
    const breath = Math.sin(time * 2.4 + this.blinkOffset);
    const waving = pose.rightArm[1] > 120 && pose.leftArm[1] < 60 ? Math.sin(time * 11) * 14 : 0;
    this.leftShoulder.rotation.set(
      radians(-pose.leftArm[0] + stride * 32),
      0,
      radians(pose.leftArm[1] + breath),
    );
    this.rightShoulder.rotation.set(
      radians(-pose.rightArm[0] - stride * 32),
      0,
      -radians(pose.rightArm[1] + breath + waving),
    );
    this.leftHip.rotation.x = radians(-pose.leftLeg - stride * 34);
    this.rightHip.rotation.x = radians(-pose.rightLeg + stride * 34);
    this.body.rotation.x = radians(pose.lean);
    this.body.position.y = this.proportions.leg + Math.abs(stride) * 0.03 + breath * 0.004;
    this.head.rotation.set(radians(pose.nod + breath * 0.8), 0, radians(pose.tilt));
  }

  private raiseCarryingArms(pose: Pose, time: number): Pose {
    const raise = (arm: [number, number], side: Hand): [number, number] => {
      if (Math.hypot(...arm) > RESTING_ARM_DEGREES) return arm;
      return this.carries.reduce(([swing, spread], {
        hand, at, until,
      }): [number, number] => {
        if (hand !== side && hand !== 'both') return [swing, spread];
        const raised = at === 0 ? 1 : snap(progress(time, at - CARRY_SECONDS, CARRY_SECONDS));
        const amount = raised * (1 - smooth(progress(time, until, CARRY_SECONDS)));
        return [mix(swing, hand === 'both' ? 56 : 55, amount), mix(spread, hand === 'both' ? -6 : 4, amount)];
      }, arm);
    };
    return { ...pose, leftArm: raise(pose.leftArm, 'left'), rightArm: raise(pose.rightArm, 'right') };
  }

  private evaluateFace(time: number): void {
    const face = latest(this.faceKeys, time) ?? 'neutral';
    const isBlinking = (time + this.blinkOffset) % 3.3 < 0.12;
    const isTalking = this.talks.some(({ start, end }) => time >= start && time < end);
    const flap = Math.sin(time * 27) + Math.sin(time * 17 + 1);
    const opening = isTalking ? clamp(Math.round(flap + 0.8), 0, 2) / 2 : 0;
    this.faceMaterial.map = this.classicFaces
      ? classicFace(face, isTalking, this.classicFaces)
      : faceTexture(face as FaceName, isBlinking, opening);
  }

  private evaluateLook(time: number): void {
    let yaw = 0;
    let pitch = 0;
    this.lookKeys.forEach(({ value, at, over }) => {
      if (time < at) return;
      const amount = at === 0 ? 1 : smooth(progress(time, at, over));
      const [toYaw, toPitch] = value ? this.headAnglesTo(value) : [0, 0];
      yaw = mix(yaw, toYaw, amount);
      pitch = mix(pitch, toPitch, amount);
    });
    this.head.rotation.y = yaw;
    this.head.rotation.x += pitch;
  }

  private headAnglesTo(target: THREE.Object3D): [number, number] {
    const isHead = target.parent?.parent instanceof Character;
    const bounds = isHead ? new THREE.Box3() : new THREE.Box3().setFromObject(target);
    const point = bounds.isEmpty()
      ? target.getWorldPosition(new THREE.Vector3())
      : bounds.getCenter(new THREE.Vector3());
    const direction = this.body.worldToLocal(point);
    direction.y -= this.proportions.torso + (isHead ? 0 : this.proportions.head / 2);
    const yaw = Math.atan2(direction.x, direction.z);
    const pitch = -Math.atan2(direction.y, Math.hypot(direction.x, direction.z));
    return [clamp(yaw, -MAX_HEAD_TURN, MAX_HEAD_TURN), clamp(pitch, -0.5, 0.5)];
  }

  private evaluateReaches(time: number): void {
    this.reaches.forEach(({
      target, hand, at, over, until,
    }) => {
      const amount = smooth(progress(time, at, over)) * (1 - smooth(progress(time, until, over)));
      if (amount === 0) return;
      const shoulders = {
        left: [this.leftShoulder], right: [this.rightShoulder], both: [this.leftShoulder, this.rightShoulder],
      }[hand];
      const point = this.body.worldToLocal(target.getWorldPosition(new THREE.Vector3()));
      shoulders.forEach((shoulder) => {
        const direction = point.clone().sub(shoulder.position).normalize();
        shoulder.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(DOWN, direction), amount);
      });
    });
  }
}

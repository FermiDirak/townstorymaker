import * as THREE from 'three';
import Character, { BODY_HEIGHT } from './Character';
import { progress } from './easing';
import named from './named';
import type { Point } from './shapes';

export type FrameSize = 'close' | 'medium' | 'full' | 'wide';

interface FrameOptions {
  size?: FrameSize;
  angle?: number;
  height?: number;
  isFollowing?: boolean;
}

interface Framing {
  viewHeightPerPerson: number;
  viewHeightPerObject: number;
  headAboveCenter: number;
}

interface View {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

const ASPECT = 9 / 16;
const FIELD_OF_VIEW = 32;
const DEFAULT_PUSH = 0.08;
const FRAMINGS: Record<FrameSize, Framing> = {
  close: { viewHeightPerPerson: 0.8, viewHeightPerObject: 1.5, headAboveCenter: 0.1 },
  medium: { viewHeightPerPerson: 1.35, viewHeightPerObject: 2.2, headAboveCenter: 0.17 },
  full: { viewHeightPerPerson: 1.95, viewHeightPerObject: 3, headAboveCenter: 0.22 },
  wide: { viewHeightPerPerson: 3.8, viewHeightPerObject: 6, headAboveCenter: 0.12 },
};

export default class ShotCamera {
  readonly lens = new THREE.PerspectiveCamera(FIELD_OF_VIEW, ASPECT, 0.1, 120);

  subjects: THREE.Object3D[] = [];

  private options: Required<FrameOptions> = {
    size: 'medium', angle: 0, height: 4, isFollowing: true,
  };

  private fixedView: { from: THREE.Vector3; to: Point | THREE.Object3D } | null = null;

  private push: number | null = null;

  private slide = 0;

  private turn = 0;

  private shakes: { at: number; seconds: number; amount: number }[] = [];

  private startView: View | null = null;

  private startCenter = new THREE.Vector3();

  frame(subjects: THREE.Object3D | THREE.Object3D[], options: FrameOptions = {}): this {
    this.subjects = Array.isArray(subjects) ? subjects : [subjects];
    if (this.subjects.length === 0 || this.subjects.some((subject) => !subject?.isObject3D)) {
      throw new Error('camera.frame() needs a character, a prop, or a list of them.');
    }
    this.options = { ...this.options, ...options };
    named('camera size', FRAMINGS, this.options.size);
    this.fixedView = null;
    return this;
  }

  place(from: Point, to: Point | THREE.Object3D, { fov = FIELD_OF_VIEW }: { fov?: number } = {}): this {
    this.fixedView = { from: new THREE.Vector3(...from), to };
    this.lens.fov = fov;
    this.lens.updateProjectionMatrix();
    return this;
  }

  pushIn(amount = 0.15): this {
    this.push = amount;
    return this;
  }

  pullOut(amount = 0.2): this {
    this.push = -amount;
    return this;
  }

  pan(distance = 0.5): this {
    this.slide = distance;
    this.push ??= 0;
    return this;
  }

  orbit(degrees = 15): this {
    this.turn = degrees;
    this.push ??= 0;
    return this;
  }

  still(): this {
    this.push = 0;
    return this;
  }

  shake({ at = 0, seconds = 0.4, amount = 0.05 } = {}): this {
    this.shakes.push({ at, seconds, amount });
    return this;
  }

  start(scene: THREE.Scene): void {
    if (this.subjects.length === 0 && !this.fixedView) {
      scene.traverse((object) => { if (object instanceof Character) this.subjects.push(object); });
    }
    this.startCenter = this.subjectCenter();
    this.startView = this.fixedView ? this.viewFromPlace() : this.viewFromFrame();
  }

  evaluate(time: number, duration: number): void {
    const { position, target } = this.startView!;
    const amount = progress(time, 0, duration);
    const eye = position.clone();
    const focus = target.clone();
    if (!this.fixedView && this.options.isFollowing) {
      const moved = this.subjectCenter().sub(this.startCenter).setY(0);
      eye.add(moved);
      focus.add(moved);
    }
    const offset = eye.clone().sub(focus).multiplyScalar(1 - (this.push ?? DEFAULT_PUSH) * amount);
    offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, THREE.MathUtils.degToRad(this.turn * amount));
    const right = new THREE.Vector3().crossVectors(THREE.Object3D.DEFAULT_UP, offset).normalize();
    focus.addScaledVector(right, this.slide * (amount - 0.5));
    this.shakes.forEach(({ at, seconds, amount: strength }) => {
      const left = 1 - progress(time, at, seconds);
      if (time < at || left === 0) return;
      focus.addScaledVector(right, Math.sin(time * 71) * strength * left);
      focus.y += Math.sin(time * 93) * strength * left;
    });
    this.lens.position.copy(focus).add(offset);
    this.lens.lookAt(focus);
    this.lens.updateMatrixWorld(true);
  }

  get focus(): THREE.Vector3 {
    return this.startView?.target ?? new THREE.Vector3();
  }

  private subjectCenter(): THREE.Vector3 {
    const center = new THREE.Vector3();
    this.subjects.forEach((subject) => center.add(subject.getWorldPosition(new THREE.Vector3())));
    return center.divideScalar(Math.max(1, this.subjects.length));
  }

  private viewFromPlace(): View {
    const { from, to } = this.fixedView!;
    if (Array.isArray(to)) return { position: from, target: new THREE.Vector3(...to) };
    const target = to instanceof Character ? to.head : to;
    return { position: from, target: new THREE.Box3().setFromObject(target).getCenter(new THREE.Vector3()) };
  }

  private viewFromFrame(): View {
    const { size, angle, height } = this.options;
    const framing = FRAMINGS[size];
    const bounds = new THREE.Box3();
    this.subjects.forEach((subject) => bounds.expandByObject(subject));
    if (bounds.isEmpty()) bounds.set(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(1, 2, 0));
    const target = bounds.getCenter(new THREE.Vector3());
    const extent = bounds.getSize(new THREE.Vector3());
    const people = this.subjects.filter((subject) => subject instanceof Character);
    let viewHeight = Math.max(extent.y, extent.x) * framing.viewHeightPerObject;
    if (people.length > 0) {
      const heads = people.map(({ head }) => head.getWorldPosition(new THREE.Vector3()));
      const tallest = Math.max(...people.map(({ scale }) => scale.y)) * BODY_HEIGHT;
      viewHeight = tallest * framing.viewHeightPerPerson;
      const spread = Math.max(...heads.map(({ x }) => x)) - Math.min(...heads.map(({ x }) => x));
      viewHeight = Math.max(viewHeight, (spread + tallest * 0.6) / ASPECT);
      const headHeight = heads.reduce((total, { y }) => total + y, 0) / heads.length + tallest * 0.14;
      target.y = headHeight - viewHeight * framing.headAboveCenter;
      if (people.length === this.subjects.length) {
        target.x = heads.reduce((total, { x }) => total + x, 0) / heads.length;
        target.z = heads.reduce((total, { z }) => total + z, 0) / heads.length;
      }
    }
    const distance = viewHeight / 2 / Math.tan(THREE.MathUtils.degToRad(this.lens.fov / 2));
    const direction = new THREE.Vector3(0, 0, 1)
      .applyAxisAngle(new THREE.Vector3(1, 0, 0), -THREE.MathUtils.degToRad(height))
      .applyAxisAngle(THREE.Object3D.DEFAULT_UP, THREE.MathUtils.degToRad(angle));
    return { position: target.clone().addScaledVector(direction, distance), target };
  }
}

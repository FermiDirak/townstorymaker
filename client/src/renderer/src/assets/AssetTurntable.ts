import * as THREE from 'three';
import FrameRenderer from '../../../engine/FrameRenderer';
import type AssetScene from './AssetScene';
import type { AssetView } from './AssetScene';

const DEGREES_PER_PIXEL = 0.5;
const LOWEST_TILT = -5;
const HIGHEST_TILT = 85;
const CLOSEST = 0.1;
const FARTHEST = 3;
const ZOOM_PER_SCROLL = 0.0015;
const ZOOM_PER_PINCH = 0.01;
/** Both in view distances, so moving feels the same for a cupcake and a street. */
const MOVES_PER_SECOND = 0.35;
const FARTHEST_MOVE = 1.25;
const LONGEST_STEP_SECONDS = 0.1;

/** Right, up and forward, by where the keys are, so other keyboard layouts work too. */
const MOVES: Record<string, [right: number, up: number, forward: number]> = {
  KeyW: [0, 0, 1], KeyS: [0, 0, -1], KeyA: [-1, 0, 0], KeyD: [1, 0, 0], KeyQ: [0, -1, 0], KeyE: [0, 1, 0],
};
const RESET_KEY = 'KeyR';

export default class AssetTurntable {
  private readonly renderer = new FrameRenderer(1, 1);

  private readonly listeners = new AbortController();

  private readonly sizeObserver: ResizeObserver;

  private readonly startTime = performance.now();

  private readonly heldKeys = new Set<string>();

  private scene: AssetScene | null = null;

  private view: AssetView | null = null;

  private frame = 0;

  private lastTime = performance.now();

  constructor(private readonly element: HTMLElement) {
    const { canvas } = this.renderer;
    const { signal } = this.listeners;
    Object.assign(canvas.style, {
      position: 'absolute', inset: '0', width: '100%', height: '100%', cursor: 'grab', touchAction: 'none',
    });
    element.append(canvas);
    canvas.addEventListener('pointerdown', ({ pointerId }) => canvas.setPointerCapture(pointerId), { signal });
    canvas.addEventListener('pointermove', this.onPointerMove, { signal });
    canvas.addEventListener('wheel', this.onWheel, { signal, passive: false });
    window.addEventListener('keydown', this.onKeyDown, { signal });
    window.addEventListener('keyup', ({ code }) => this.heldKeys.delete(code), { signal });
    window.addEventListener('blur', () => this.heldKeys.clear(), { signal });
    this.sizeObserver = new ResizeObserver(() => this.resize());
    this.sizeObserver.observe(element);
    this.resize();
    this.tick();
  }

  show(scene: AssetScene, isSameAsset: boolean): void {
    this.scene?.dispose();
    this.scene = scene;
    if (!isSameAsset || !this.view) this.view = scene.startView();
  }

  dispose(): void {
    cancelAnimationFrame(this.frame);
    this.sizeObserver.disconnect();
    this.listeners.abort();
    this.scene?.dispose();
    this.renderer.canvas.remove();
    this.renderer.dispose();
  }

  private onPointerMove = ({ buttons, movementX, movementY }: PointerEvent): void => {
    if (buttons !== 1 || !this.view) return;
    this.view.turn -= movementX * DEGREES_PER_PIXEL;
    this.view.tilt = THREE.MathUtils.clamp(
      this.view.tilt + movementY * DEGREES_PER_PIXEL, LOWEST_TILT, HIGHEST_TILT,
    );
  };

  /** A trackpad pinch arrives as scrolling with Ctrl held. */
  private onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    if (!this.view) return;
    const amount = event.deltaY * (event.ctrlKey ? ZOOM_PER_PINCH : ZOOM_PER_SCROLL);
    this.view.zoom = THREE.MathUtils.clamp(this.view.zoom * Math.exp(amount), CLOSEST, FARTHEST);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.metaKey || event.ctrlKey || event.altKey) {
      this.heldKeys.clear();
      return;
    }
    if (event.code in MOVES) this.heldKeys.add(event.code);
    else if (event.code === RESET_KEY && this.scene) this.view = this.scene.startView();
  };

  private move(seconds: number): void {
    if (!this.scene || !this.view || this.heldKeys.size === 0) return;
    const { distance, lowestOffset } = this.scene;
    const { offset, turn, zoom } = this.view;
    const step = new THREE.Vector3();
    this.heldKeys.forEach((code) => {
      const [right, up, forward] = MOVES[code];
      step.add(new THREE.Vector3(right, up, -forward));
    });
    step
      .applyAxisAngle(THREE.Object3D.DEFAULT_UP, THREE.MathUtils.degToRad(turn))
      .setLength(step.lengthSq() > 0 ? distance * zoom * MOVES_PER_SECOND * seconds : 0);
    offset.add(step).clampLength(0, distance * FARTHEST_MOVE);
    offset.y = Math.max(offset.y, lowestOffset);
  }

  private resize(): void {
    const { width, height } = this.element.getBoundingClientRect();
    const scale = window.devicePixelRatio;
    this.renderer.resize(
      Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)),
    );
  }

  private tick = (): void => {
    this.frame = requestAnimationFrame(this.tick);
    const now = performance.now();
    this.move(Math.min(LONGEST_STEP_SECONDS, (now - this.lastTime) / 1000));
    this.lastTime = now;
    if (this.view) this.scene?.draw(this.renderer, (now - this.startTime) / 1000, this.view);
  };
}

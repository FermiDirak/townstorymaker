import FrameRenderer from '../../../engine/FrameRenderer';
import type AssetScene from './AssetScene';

const DEGREES_PER_PIXEL = 0.5;
const START_TILT = 8;

export default class AssetTurntable {
  private readonly renderer = new FrameRenderer(1, 1);

  private readonly listeners = new AbortController();

  private readonly sizeObserver: ResizeObserver;

  private readonly startTime = performance.now();

  private scene: AssetScene | null = null;

  private turn = 0;

  private tilt = START_TILT;

  private frame = 0;

  constructor(private readonly element: HTMLElement) {
    const { canvas } = this.renderer;
    const { signal } = this.listeners;
    Object.assign(canvas.style, {
      position: 'absolute', inset: '0', width: '100%', height: '100%', cursor: 'grab', touchAction: 'none',
    });
    element.append(canvas);
    canvas.addEventListener('pointerdown', ({ pointerId }) => canvas.setPointerCapture(pointerId), { signal });
    canvas.addEventListener('pointermove', this.onPointerMove, { signal });
    this.sizeObserver = new ResizeObserver(() => this.resize());
    this.sizeObserver.observe(element);
    this.resize();
    this.tick();
  }

  show(scene: AssetScene, isSameAsset: boolean): void {
    this.scene?.dispose();
    this.scene = scene;
    if (isSameAsset) return;
    this.turn = scene.startTurn;
    this.tilt = START_TILT;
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
    if (buttons !== 1 || !this.scene) return;
    const { turn, lowest, highest } = this.scene.limits;
    this.turn = Math.min(turn, Math.max(-turn, this.turn - movementX * DEGREES_PER_PIXEL));
    this.tilt = Math.min(highest, Math.max(lowest, this.tilt + movementY * DEGREES_PER_PIXEL));
  };

  private resize(): void {
    const { width, height } = this.element.getBoundingClientRect();
    const scale = window.devicePixelRatio;
    this.renderer.resize(
      Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)),
    );
  }

  private tick = (): void => {
    this.frame = requestAnimationFrame(this.tick);
    const seconds = (performance.now() - this.startTime) / 1000;
    this.scene?.draw(this.renderer, seconds, this.turn, this.tilt);
  };
}

const DRAG_THRESHOLD = 5;
const GLIDE_KEPT_PER_FRAME = 0.94;
const SLOWEST_GLIDE = 0.3;
const PAUSE_BEFORE_RELEASE_MS = 80;

interface Drag {
  pointerId: number;
  startX: number;
  startScroll: number;
  isMoving: boolean;
}

export default class DragScroller {
  private drag: Drag | null = null;

  private lastX = 0;

  private lastMoveTime = 0;

  private speed = 0;

  private glideFrame = 0;

  private readonly listeners = new AbortController();

  constructor(private readonly element: HTMLElement) {
    const { signal } = this.listeners;
    element.addEventListener('pointerdown', this.onPointerDown, { signal });
    element.addEventListener('pointermove', this.onPointerMove, { signal });
    element.addEventListener('pointerup', this.onPointerEnd, { signal });
    element.addEventListener('pointercancel', this.onPointerEnd, { signal });
    element.addEventListener('wheel', this.onWheel, { signal, passive: false });
    element.addEventListener('dragstart', (event) => event.preventDefault(), { signal });
  }

  dispose(): void {
    cancelAnimationFrame(this.glideFrame);
    this.listeners.abort();
  }

  private onPointerDown = ({
    button, pointerType, pointerId, clientX,
  }: PointerEvent): void => {
    cancelAnimationFrame(this.glideFrame);
    if (button !== 0 || pointerType === 'touch') return;
    this.speed = 0;
    this.lastX = clientX;
    this.drag = {
      pointerId, startX: clientX, startScroll: this.element.scrollLeft, isMoving: false,
    };
  };

  private onPointerMove = ({ pointerId, clientX, timeStamp }: PointerEvent): void => {
    const { drag, element } = this;
    if (drag?.pointerId !== pointerId) return;
    if (!drag.isMoving) {
      if (Math.abs(clientX - drag.startX) < DRAG_THRESHOLD) return;
      drag.isMoving = true;
      element.setPointerCapture(pointerId);
      element.style.cursor = 'grabbing';
    }
    element.scrollLeft = drag.startScroll - (clientX - drag.startX);
    this.speed = this.speed * 0.5 + (this.lastX - clientX) * 0.5;
    this.lastX = clientX;
    this.lastMoveTime = timeStamp;
  };

  private onPointerEnd = ({ pointerId, timeStamp }: PointerEvent): void => {
    const { drag, element } = this;
    if (drag?.pointerId !== pointerId) return;
    this.drag = null;
    if (!drag.isMoving) return;
    element.style.cursor = '';
    this.ignoreNextClick();
    if (timeStamp - this.lastMoveTime < PAUSE_BEFORE_RELEASE_MS) this.glide(element.scrollLeft);
  };

  private onWheel = (event: WheelEvent): void => {
    cancelAnimationFrame(this.glideFrame);
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    event.preventDefault();
    this.element.scrollLeft += event.deltaY;
  };

  private ignoreNextClick(): void {
    const click = new AbortController();
    this.element.addEventListener('click', (event) => event.stopPropagation(), {
      capture: true, once: true, signal: click.signal,
    });
    setTimeout(() => click.abort());
  }

  private glide(from: number): void {
    if (Math.abs(this.speed) < SLOWEST_GLIDE) return;
    const position = from + this.speed;
    this.element.scrollLeft = position;
    this.speed *= GLIDE_KEPT_PER_FRAME;
    this.glideFrame = requestAnimationFrame(() => this.glide(position));
  }
}

import type { Object3D } from 'three';

/** Grows a thing from nothing, overshoots a little, then settles. */
export function pop(thing: Object3D, time: number, at: number, seconds = 0.3): void {
  const t = Math.min(1, Math.max(0, (time - at) / seconds));
  const size = t === 0 ? 0.0001 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
  thing.scale.setScalar(Math.max(0.0001, size));
}

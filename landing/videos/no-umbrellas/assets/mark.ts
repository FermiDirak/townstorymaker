import { Object3D } from 'three';

/** An invisible spot for people to look at. */
export function mark(x: number, y: number, z: number): Object3D {
  const spot = new Object3D();
  spot.position.set(x, y, z);
  return spot;
}

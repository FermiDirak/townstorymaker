import { LatheGeometry, Vector2, type Group } from 'three';
import { gather, paint, part } from 'sharedAssets/building/parts';

const turned = (points: [number, number][]) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 44);

/** A tall felt hat with a red band. Its origin is near the top, so it sits low when it's carried. */
export function topHat(): Group {
  const felt = Object.assign(paint('#2a2630', 0.35), { side: 2 as const });
  return gather('topHat', [
    part(turned([[0, 0.01], [0.23, 0.01], [0.275, 0.022], [0.302, 0.045], [0.311, 0.04], [0.292, 0.008], [0.24, -0.008], [0, -0.008]]), felt, [0, -0.3, 0]),
    part(turned([[0.225, 0], [0.21, 0.1], [0.212, 0.22], [0.23, 0.34], [0.225, 0.355], [0, 0.358]]), felt, [0, -0.295, 0]),
    part(turned([[0.23, 0.005], [0.232, 0.012], [0.219, 0.08], [0.212, 0.082]]), paint('#8c2f39', 0.5), [0, -0.295, 0]),
  ]);
}

/** The hat on someone's head: the brim rests at the hairline, and the hair is tucked up inside. */
export function wornTopHat(): Group {
  const hat = topHat();
  hat.scale.set(1.2, 1.18, 1.24);
  hat.position.set(0, 0.735, -0.022);
  hat.rotation.x = -0.17;
  return hat;
}

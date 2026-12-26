import { LatheGeometry, Vector2, type Group } from 'three';
import { gather, paint, part } from '../building/parts';

const turned = (points: [number, number][]) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 44);

/** The Mayor's hat, once it's off his head. Sits low in the hands, so it never covers a face. */
export function topHat(): Group {
  const felt = Object.assign(paint('#2a2630', 0.35), { side: 2 as const });
  return gather('topHat', [
    part(turned([[0, 0.01], [0.23, 0.01], [0.32, 0.025], [0.35, 0.05], [0.36, 0.045], [0.34, 0.01], [0.24, -0.008], [0, -0.008]]), felt, [0, -0.3, 0]),
    part(turned([[0.225, 0], [0.21, 0.1], [0.212, 0.22], [0.23, 0.34], [0.225, 0.355], [0, 0.358]]), felt, [0, -0.295, 0]),
    part(turned([[0.23, 0.005], [0.232, 0.012], [0.219, 0.08], [0.212, 0.082]]), paint('#8c2f39', 0.5), [0, -0.295, 0]),
  ]);
}

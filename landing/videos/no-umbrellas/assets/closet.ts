import { box } from 'townstorymaker';
import { CylinderGeometry, Group } from 'three';
import { blob, gather, paint, part, rod } from '../building/parts';

const WOOD = '#8f5f42';

function coat(color: string, x: number, length: number): Group {
  return gather('coat', [
    box({ size: [0.13, length, 0.42], color, surface: 'plaster', accent: color, round: 0.015, at: [0, 1.86 - length, -0.04] }),
    box({ size: [0.11, length * 0.72, 0.13], color, surface: 'plaster', accent: color, round: 0.015, at: [0.01, 1.84 - length * 0.72, 0.235] }),
    rod(0.012, 0.1, paint('#c89a4c', 0.3), [0, 1.93, 0]),
  ], [x, 0, 0]);
}

/** A wardrobe with both doors open and coats inside. 2.3 tall. */
export function closet({ at = [0, 0, 0] as [number, number, number], turn = 0 } = {}): Group {
  const panel = (size: [number, number, number], where: [number, number, number], color = WOOD) => box({ size, surface: 'planks', color, accent: '#4c3024', at: where });
  const group = gather('closet', [
    panel([1.4, 2.3, 0.06], [0, 0, -0.35], '#5d3f33'),
    panel([0.08, 2.3, 0.7], [-0.7, 0, 0]),
    panel([0.08, 2.3, 0.7], [0.7, 0, 0]),
    box({ size: [1.62, 0.12, 0.84], color: '#a57250', round: 0.05, at: [0, 2.25, 0] }),
    box({ size: [1.56, 0.14, 0.8], color: '#a57250', round: 0.05, at: [0, 0, 0] }),
    rod(0.022, 1.36, paint('#c89a4c', 0.3), [0, 1.98, 0], [0, 0, Math.PI / 2]),
    coat('#a88bc9', -0.52, 1.15),
    coat('#c9a45c', -0.29, 1.25),
    coat('#6d8fa8', 0.33, 1.0),
    coat('#86a58c', 0.55, 1.12),
    part(new CylinderGeometry(0.24, 0.24, 0.22, 36), paint('#d9b7a4'), [-0.32, 2.49, 0]),
    part(new CylinderGeometry(0.255, 0.255, 0.07, 36), paint('#f1dccb'), [-0.32, 2.6, 0]),
    box({ size: [0.55, 0.2, 0.4], color: '#8fa6b0', round: 0.03, at: [0.32, 2.38, 0] }),
    ...[-0.47, -0.3].map((x) => box({ size: [0.13, 0.14, 0.3], color: '#6d4a3c', round: 0.06, at: [x, 0.14, 0.12] })),
  ], at, turn);
  for (const side of [-1, 1]) {
    const hinge = new Group();
    hinge.position.set(side * 0.72, 0, 0.36);
    hinge.rotation.y = side * 0.35;
    hinge.add(
      panel([0.06, 2.2, 0.66], [0, 0.05, 0.33]),
      ...[0.28, 1.24].flatMap((y) => [-1, 1].map((face) => box({ size: [0.02, 0.8, 0.44], color: '#a57250', round: 0.01, at: [face * 0.032, y, 0.33] }))),
      blob([0.06, 0.06, 0.06], paint('#d9b56a', 0.3), [-side * 0.05, 1.12, 0.58]),
    );
    group.add(hinge);
  }
  return group;
}

import { box } from 'townstorymaker';
import { Group } from 'three';

export function bread({ color = '#d99a4e' } = {}): Group {
  const loaf = new Group();
  loaf.name = 'bread';
  loaf.add(box({ size: [0.62, 0.24, 0.26], color }), ...[-0.18, 0, 0.18].map((x) => box({ size: [0.05, 0.02, 0.27], color: '#f3cf94', at: [x, 0.235, 0] })));
  return loaf;
}

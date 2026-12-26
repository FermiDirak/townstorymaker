import { box } from 'townstorymaker';
import { Group } from 'three';
import { bedsideLamp, braidedRug, paperedWall, picture } from './furniture';

/** A warm room with papered walls. Its back wall is at z = -2.9. Use mood('cozy'). */
export function parlour(): Group {
  const group = new Group();
  group.name = 'parlour';
  group.add(
    box({ size: [12, 0.2, 20], surface: 'planks', color: '#a9774f', accent: '#5f4031', at: [0, -0.2, 6.5] }),
    paperedWall({ width: 12, at: [0, 0, -2.9] }),
    paperedWall({ width: 9, at: [-5, 0, 1], turn: 90 }),
    paperedWall({ width: 9, at: [5, 0, 1], turn: -90 }),
    picture({ at: [-0.45, 2.3, -2.86] }),
    picture({ at: [0.45, 2.3, -2.86], kind: 'boat' }),
    picture({ at: [3.4, 2.1, -2.86] }),
    picture({ at: [-3.4, 2.1, -2.86], kind: 'boat' }),
    bedsideLamp({ at: [-1.9, 0, -2.5] }),
    bedsideLamp({ at: [1.9, 0, -2.5] }),
    braidedRug({ at: [0, 0, 0.35] }),
  );
  return group;
}

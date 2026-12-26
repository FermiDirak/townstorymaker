import { bench, box } from 'townstorymaker';
import { Group } from 'three';
import { closet } from './closet';
import { bedsideLamp, braidedRug, paperedWall, picture, quiltBed, rainyWindow } from './furniture';

/** Grandma's bedroom: bed on the left, closet on the right. `seat` is the near edge of the bed. */
export function bedroom() {
  const group = new Group();
  group.name = 'bedroom';
  // People sit on a hidden bench at the bed's edge, so their legs hang in front of it.
  const seat = bench({ at: [-1.1, 0, -0.72] });
  seat.visible = false;
  group.add(
    box({ size: [8, 0.2, 20], surface: 'planks', color: '#a9774f', accent: '#5f4031', at: [0, -0.2, 6.5] }),
    paperedWall({ at: [0, 0, -2.9] }),
    paperedWall({ width: 9, at: [-3.5, 0, 1], turn: 90 }),
    paperedWall({ width: 9, at: [3.5, 0, 1], turn: -90 }),
    quiltBed({ at: [-1.1, 0, -1.45] }),
    bedsideLamp({ at: [0.42, 0, -2.55] }),
    closet({ at: [1.5, 0, -2.4] }),
    rainyWindow({ at: [-1.15, 2.25, -2.85] }),
    picture({ at: [0.36, 2.35, -2.86] }),
    picture({ at: [0.36, 1.72, -2.86], kind: 'boat' }),
    picture({ at: [-2.75, 2.1, -2.86], kind: 'boat' }),
    braidedRug({ at: [0, 0, 0.55] }),
    seat,
  );
  return { group, seat };
}

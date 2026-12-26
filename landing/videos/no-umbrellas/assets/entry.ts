import { box, stretchToSize, surface } from 'townstorymaker';
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { coatHooks, paperedWall, picture } from './furniture';
import { blob, cutout, gather, paint, part, slab } from '../building/parts';

/** Grandma's front door, 2.4 tall. `hinge.rotation.y` opens it. */
export function cottageDoor() {
  const hinge = new Group();
  hinge.position.set(-0.55, 0, 0);
  hinge.add(
    box({ size: [1.1, 2.2, 0.08], surface: 'planks', color: '#4f7f8c', accent: '#2f4f59', at: [0.55, 0, 0] }),
    ...[0.2, 1.22].flatMap((y) => [-1, 1].map((face) => box({ size: [0.76, 0.8, 0.03], color: '#5d909d', round: 0.014, at: [0.55, y, face * 0.045] }))),
    ...[-1, 1].map((face) => blob([0.11, 0.11, 0.11], paint('#e0b457', 0.25), [0.98, 1.08, face * 0.09])),
    slab([0.3, 0.05, 0.02], paint('#e0b457', 0.25), [0.55, 1.12, 0.055]),
  );
  const frame = '#f7efe0';
  const group = gather('door', [
    box({ size: [0.14, 2.36, 0.28], color: frame, round: 0.03, at: [-0.63, 0, 0] }),
    box({ size: [0.14, 2.36, 0.28], color: frame, round: 0.03, at: [0.63, 0, 0] }),
    box({ size: [1.56, 0.16, 0.32], color: frame, round: 0.04, at: [0, 2.24, 0] }),
    hinge,
  ]);
  return Object.assign(group, { hinge });
}

/** Rooftops in the rain, a long way off. */
function farHouses(sky: string, isNight: boolean): Group {
  const flat = (color: string) => new MeshBasicMaterial({ color });
  const homes = [[-2.5, 1.7, '#7f8ca3'], [-0.75, 2.2, '#8b93ad'], [1.05, 1.8, '#79879f'], [2.8, 2.1, '#8b93ad']] as const;
  return gather('farHouses', [
    part(new PlaneGeometry(26, 14), flat(sky), [0, 4, -8]),
    ...homes.flatMap(([x, height, color], index) => {
      const wall = flat(isNight ? ['#2f3a5e', '#36416a', '#2b3658', '#36416a'][index] : color);
      return [
        part(cutout([[-0.85, 0], [0.85, 0], [0.85, height], [0, height + 0.85], [-0.85, height]], 0.1), wall, [x, -0.1, -7.6]),
        ...[-0.36, 0.36].map((offset) => part(new PlaneGeometry(0.32, 0.44), flat('#ffd28a'), [x + offset, height - 0.45, -7.45])),
      ];
    }),
  ]);
}

/** Grandma's front door, seen from inside, with the wet street behind it. */
export function entry({ isNight = false } = {}) {
  const group = new Group();
  group.name = 'entry';
  const front = cottageDoor();
  const above = new Mesh(stretchToSize(slab([1.5, 3.7, 0.2], paint('#fff'), [0, 0, 0]).geometry, 'wallpaper'), surface('wallpaper', { color: '#c4b3bd', accent: '#f1e3dc' }));
  above.position.set(0, 4.2, 0);
  group.add(
    box({ size: [12, 0.1, 9], surface: 'planks', color: '#a9774f', accent: '#5f4031', at: [0, -0.1, 4.4] }),
    paperedWall({ width: 6, at: [-3.68, 0, 0.1] }),
    paperedWall({ width: 6, at: [3.68, 0, 0.1] }),
    above,
    coatHooks({ at: [1.5, 1.75, 0.13] }),
    picture({ at: [-1.35, 1.85, 0.13] }),
    box({ size: [1.15, 0.03, 0.62], color: '#8c6f5a', round: 0.015, at: [0, 0, 0.72] }),
    box({ size: [0.98, 0.035, 0.46], color: '#b3967a', round: 0.015, at: [0, 0, 0.72] }),
    box({ size: [12, 0.1, 8], surface: 'cobbles', color: isNight ? '#59627f' : '#878d9c', accent: isNight ? '#2c3350' : '#4a4d5c', at: [0, -0.1, -4.1] }),
    farHouses(isNight ? '#26335a' : '#a3b3c4', isNight),
    front,
  );
  return { group, door: front };
}

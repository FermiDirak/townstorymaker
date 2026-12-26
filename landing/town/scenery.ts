import * as THREE from 'three';
import { leafyTree } from '../videos/trailer/assets/greenery';
import { streetLantern } from '../videos/trailer/assets/streetLantern';
import { town } from '../videos/trailer/assets/town';
import { townhouse } from '../videos/trailer/assets/townhouse';
import {
  gather, light, paint, part, slab,
} from '../videos/trailer/building/parts';
import bake from './bake';

const WALLS = ['#b59ac9', '#eec98f', '#9fbf98', '#e5a08a'];
const ROOFS = ['#5c4a78', '#51688a', '#7a4c52', '#4e6a66'];
const BACK_ROW = -8;
const DOORS = ['#e0a84f', '#3f7382', '#a8583f', '#51688a'];

/** The videos' street, with more houses at both ends for wide screens. */
export function longStreet(isNight: boolean): THREE.Group {
  const group = town({ isNight, isWet: false });
  // The back row would stand behind the page's words.
  group.remove(...group.children.filter(({ position }) => position.z < BACK_ROW));
  [-1, 1].forEach((side) => {
    [12.1, 15.1, 18.1, 21.1].forEach((x, index) => group.add(townhouse({
      wall: WALLS[index], roof: ROOFS[index], door: DOORS[index], hasTimber: index % 2 === 1, height: 3.1 + (index % 3) * 0.2, at: [side * x, 0.1, -5.8],
    })));
    [10.6, 16.6].forEach((x) => group.add(leafyTree({ at: [side * x, 0.1, -4.7], turn: x * 9 })));
    group.add(streetLantern({ at: [side * 7.6, 0.1, -3.85], isBright: isNight }));
  });
  const street = bake(group);
  // This camera is low and has no glow or shading to soften the stones, so their bumps would shimmer.
  street.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || !object.material.map) return;
    object.material.bumpMap = null;
    object.material.map.anisotropy = 16;
  });
  return street;
}

/** A little red car with round wheels. Drives towards +x. */
export function car(isNight: boolean): THREE.Group {
  const red = paint('#cf3b33', 0.35);
  const cream = paint('#f6ecd8', 0.5);
  const glass = paint('#a9d3e6', 0.15);
  const chrome = paint('#d7dae0', 0.25);
  const tire = paint('#25262c', 0.8);
  const side = new THREE.Shape();
  side.moveTo(-1.45, 0.3);
  side.lineTo(1.42, 0.3);
  side.quadraticCurveTo(1.55, 0.72, 1.3, 0.84);
  side.quadraticCurveTo(0.95, 0.93, 0.68, 0.94);
  side.lineTo(-1.2, 0.94);
  side.quadraticCurveTo(-1.6, 0.86, -1.45, 0.3);
  const cabin = new THREE.Shape();
  cabin.moveTo(-1.02, 0.9);
  cabin.lineTo(0.66, 0.9);
  cabin.quadraticCurveTo(0.42, 1.44, 0.2, 1.5);
  cabin.lineTo(-0.72, 1.5);
  cabin.quadraticCurveTo(-1, 1.42, -1.02, 0.9);
  const shell = (shape: THREE.Shape, depth: number, material: THREE.Material) => part(
    new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 4, curveSegments: 14,
    }), material, [0, 0, -depth / 2],
  );
  const wheels = [-0.88, 0.88].flatMap((x) => [-1, 1].flatMap((z) => [
    part(new THREE.CylinderGeometry(0.31, 0.31, 0.2, 28), tire, [x, 0.31, z * 0.62], [Math.PI / 2, 0, 0]),
    part(new THREE.CylinderGeometry(0.17, 0.17, 0.22, 24), chrome, [x, 0.31, z * 0.62], [Math.PI / 2, 0, 0]),
  ]));
  return bake(gather('car', [
    shell(side, 1.2, red),
    shell(cabin, 1, cream),
    ...[-1, 1].flatMap((z) => [
      slab([0.56, 0.36, 0.02], glass, [-0.52, 1.18, z * 0.585]), slab([0.5, 0.36, 0.02], glass, [0.1, 1.18, z * 0.585]),
      slab([2.5, 0.05, 0.03], cream, [-0.05, 0.62, z * 0.68]), slab([0.16, 0.035, 0.03], chrome, [-0.22, 0.78, z * 0.68]),
      part(new THREE.SphereGeometry(0.11, 18, 12), light('#ffe9b0', isNight ? 1.6 : 0.5), [1.47, 0.62, z * 0.42]),
    ]),
    ...[-1, 1].map((x) => slab([0.12, 0.12, 1.3], chrome, [x * 1.5, 0.35, 0])),
    ...wheels,
  ]));
}

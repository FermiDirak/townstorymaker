import {
  BoxGeometry, CapsuleGeometry, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Shape, SphereGeometry, Vector2,
  type BufferGeometry, type Material,
} from 'three';

type Point = [number, number, number];

/** Small building blocks for the town. These make parts, not things to put in a shot by themselves. */
export const paint = (color: string, roughness = 0.75) => new MeshStandardMaterial({ color, roughness });

export const light = (color: string, strength = 1) =>
  new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: strength, roughness: 0.6 });

export function part(geometry: BufferGeometry, material: Material, at: Point = [0, 0, 0], turn: Point = [0, 0, 0]): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.rotation.set(...turn);
  mesh.castShadow = !(material instanceof MeshBasicMaterial);
  mesh.receiveShadow = true;
  return mesh;
}

export const slab = ([width, height, depth]: Point, material: Material, at: Point, turn?: Point) =>
  part(new BoxGeometry(width, height, depth), material, at, turn);

export const rod = (radius: number, length: number, material: Material, at: Point, turn?: Point) =>
  part(new CapsuleGeometry(radius, length, 5, 14), material, at, turn);

export function blob([width, height, depth]: Point, material: Material, at: Point, turn?: Point): Mesh {
  const mesh = part(new SphereGeometry(0.5, 22, 16), material, at, turn);
  mesh.scale.set(width, height, depth);
  return mesh;
}

/** A flat outline with some thickness, such as a gable. */
export function cutout(points: [number, number][], depth: number, soft = 0): BufferGeometry {
  return new ExtrudeGeometry(new Shape(points.map(([x, y]) => new Vector2(x, y))), {
    depth, bevelEnabled: soft > 0, bevelSize: soft, bevelThickness: soft, bevelSegments: 3, curveSegments: 20,
  });
}

export function gather(name: string, parts: (Mesh | Group)[], at: Point = [0, 0, 0], turn = 0): Group {
  const group = new Group();
  group.name = name;
  group.add(...parts);
  group.position.set(...at);
  group.rotation.y = (turn * Math.PI) / 180;
  return group;
}

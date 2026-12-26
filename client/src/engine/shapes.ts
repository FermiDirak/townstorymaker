import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export type Point = [number, number, number];

export interface Placement {
  at?: Point;
  turn?: number;
}

export function material(color: THREE.ColorRepresentation): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0 });
}

function solid(geometry: THREE.BufferGeometry, color: THREE.ColorRepresentation): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material(color));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function block(
  [width, height, depth]: Point, color: THREE.ColorRepresentation, position: Point = [0, 0, 0], round?: number,
): THREE.Mesh {
  const bevel = round === undefined
    ? Math.min(0.04, width / 4, height / 4, depth / 4)
    : Math.min(round, width / 2, height / 2, depth / 2);
  const mesh = solid(new RoundedBoxGeometry(width, height, depth, round === undefined ? 2 : 5, bevel), color);
  mesh.position.set(...position);
  return mesh;
}

export function tube(
  radius: number, height: number, color: THREE.ColorRepresentation, position: Point = [0, 0, 0],
): THREE.Mesh {
  const mesh = solid(new THREE.CylinderGeometry(radius, radius, height, 24), color);
  mesh.position.set(...position);
  return mesh;
}

export function sphere(
  radius: number, color: THREE.ColorRepresentation, position: Point = [0, 0, 0],
): THREE.Mesh {
  const mesh = solid(new THREE.SphereGeometry(radius, 28, 20), color);
  mesh.position.set(...position);
  return mesh;
}

export function place<T extends THREE.Object3D>(object: T, { at, turn }: Placement): T {
  if (at) object.position.set(...at);
  if (turn !== undefined) object.rotation.y = THREE.MathUtils.degToRad(turn);
  return object;
}

export function assemble(name: string, placement: Placement, ...parts: THREE.Object3D[]): THREE.Group {
  const group = new THREE.Group();
  group.name = name;
  group.add(...parts);
  return place(group, placement);
}

export function writing(
  text: string, [width, height]: [number, number], background: string, ink: string,
): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.round((512 * height) / width);
  const context = canvas.getContext('2d')!;
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = ink;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const lines = text.split('\n');
  let size = (canvas.height / lines.length) * 0.7;
  const setFont = () => { context.font = `900 ${size}px Nunito, sans-serif`; };
  setFont();
  const widest = Math.max(1, ...lines.map((line) => context.measureText(line).width));
  size = Math.min(size, (size * canvas.width * 0.86) / widest);
  setFont();
  const lineHeight = size * 1.15;
  lines.forEach((line, index) => {
    const y = canvas.height / 2 + (index - (lines.length - 1) / 2) * lineHeight;
    context.fillText(line, canvas.width / 2, y);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.8 }),
  );
}

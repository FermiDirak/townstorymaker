import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { whenLoaded } from './pictures';

/** Hair, a hat or anything else on the head: the text of an .obj file whose origin is the neck, and its picture. */
export interface Wearable {
  shape: string;
  image?: string;
  /** Multiplies the picture, so brown hair can be made darker, or grey hair whiter. */
  color?: string;
  isShiny?: boolean;
}

const shapes = new Map<string, THREE.BufferGeometry[]>();

function readShape(text: string): THREE.BufferGeometry[] {
  const known = shapes.get(text);
  if (known) return known;
  const geometries: THREE.BufferGeometry[] = [];
  new OBJLoader().parse(text).traverse((object) => {
    if (object instanceof THREE.Mesh) geometries.push(object.geometry as THREE.BufferGeometry);
  });
  if (geometries.length === 0) throw new Error('Can\'t read a shape in `wears`. Import an .obj file, such as import hair from \'./hair.obj\'.');
  shapes.set(text, geometries);
  return geometries;
}

export function wearable({
  shape, image, color = '#ffffff', isShiny = false,
}: Wearable): THREE.Mesh[] {
  const material = new THREE.MeshStandardMaterial({ color, roughness: isShiny ? 0.35 : 0.7, side: THREE.DoubleSide });
  if (image) {
    whenLoaded([image], ([picture]) => {
      material.map = new THREE.Texture(picture);
      material.map.colorSpace = THREE.SRGBColorSpace;
      material.map.anisotropy = 8;
      material.map.wrapS = THREE.RepeatWrapping;
      material.map.wrapT = THREE.RepeatWrapping;
      material.map.needsUpdate = true;
      material.needsUpdate = true;
    });
  }
  return readShape(shape).map((geometry) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  });
}

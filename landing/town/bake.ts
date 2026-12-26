import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

interface Batch {
  material: THREE.MeshStandardMaterial;
  isTinted: boolean;
  geometries: THREE.BufferGeometry[];
}

/** Joins still scenery into a few big shapes. A street has thousands of parts, too many to draw one by one. */
export default function bake(source: THREE.Object3D): THREE.Group {
  const baked = new THREE.Group();
  baked.name = source.name;
  const batches = new Map<string, Batch>();
  source.updateMatrixWorld(true);
  source.traverse((object) => {
    if (object instanceof THREE.Light) {
      const light = object.clone();
      light.position.setFromMatrixPosition(object.matrixWorld);
      baked.add(light);
    }
    if (!(object instanceof THREE.Mesh)) return;
    const material = object.material as THREE.MeshStandardMaterial;
    const isGlowing = material.emissiveIntensity * Math.max(...(material.emissive ?? new THREE.Color(0)).toArray()) > 0;
    const isTinted = !material.map && !isGlowing && !material.transparent;
    const key = isTinted
      ? `${material.roughness > 0.5}/${material.side}`
      : [material.map?.uuid, material.color.getHex(), isGlowing && material.emissiveIntensity, material.transparent].join('/');
    const geometry = (object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone()) as THREE.BufferGeometry;
    Object.keys(geometry.attributes).filter((name) => !['position', 'normal', 'uv'].includes(name)).forEach((name) => geometry.deleteAttribute(name));
    if (isTinted) {
      geometry.deleteAttribute('uv');
      const { count } = geometry.attributes.position;
      const colors = new Float32Array(count * 3);
      for (let index = 0; index < count; index += 1) material.color.toArray(colors, index * 3);
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    }
    geometry.applyMatrix4(object.matrixWorld);
    const batch = batches.get(key) ?? { material, isTinted, geometries: [] };
    batch.geometries.push(geometry);
    batches.set(key, batch);
  });
  batches.forEach(({ material, isTinted, geometries }) => {
    const finish = isTinted
      ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: material.roughness, side: material.side })
      : material;
    const mesh = new THREE.Mesh(mergeGeometries(geometries)!, finish);
    geometries.forEach((geometry) => geometry.dispose());
    mesh.castShadow = !material.transparent;
    mesh.receiveShadow = true;
    baked.add(mesh);
  });
  return baked;
}

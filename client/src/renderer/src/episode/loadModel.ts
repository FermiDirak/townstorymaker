import type { Group } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export default async function loadModel(url: string, path: string): Promise<Group> {
  try {
    const { scene } = await new GLTFLoader().loadAsync(url);
    scene.traverse((object) => { Object.assign(object, { castShadow: true, receiveShadow: true }); });
    return scene;
  } catch {
    throw new Error(`Can't load the model "${path}". Paths start at the project folder and end in .glb.`);
  }
}

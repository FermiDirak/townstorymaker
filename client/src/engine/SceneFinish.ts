import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import CornerShading from './CornerShading';

/** How a scene is finished after it's drawn: soft shading in corners, glow on bright things, and color grading. */
export interface Finish {
  exposure: number;
  glow: { strength: number; radius: number; threshold: number };
  shading: { radius: number; strength: number };
  saturation: number;
  contrast: number;
  tint: [number, number, number];
}

const GRADE = {
  uniforms: {
    tDiffuse: { value: null },
    saturation: { value: 1 },
    contrast: { value: 1 },
    tint: { value: new THREE.Vector3(1, 1, 1) },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float saturation, contrast;
    uniform vec3 tint;
    varying vec2 vUv;
    void main() {
      vec3 color = texture2D(tDiffuse, vUv).rgb * tint;
      color = (color - 0.5) * contrast + 0.5;
      float grey = dot(color, vec3(0.2126, 0.7152, 0.0722));
      gl_FragColor = vec4(clamp(mix(vec3(grey), color, saturation), 0.0, 1.0), 1.0);
    }`,
};

export function finishOf(scene: THREE.Scene): Finish | null {
  return (scene.userData.finish as Finish | undefined) ?? null;
}

export default class SceneFinish {
  private readonly composer: EffectComposer;

  private readonly picture: RenderPass;

  private readonly shading: CornerShading;

  private readonly glow: UnrealBloomPass;

  private readonly grade = new ShaderPass(GRADE);

  private size = new THREE.Vector2();

  constructor(private readonly renderer: THREE.WebGLRenderer, scene: THREE.Scene, lens: THREE.Camera) {
    renderer.getSize(this.size);
    const { x, y } = this.size;
    const target = new THREE.WebGLRenderTarget(x, y, {
      type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(x, y),
    });
    this.composer = new EffectComposer(renderer, target);
    this.picture = new RenderPass(scene, lens);
    this.shading = new CornerShading(lens);
    this.glow = new UnrealBloomPass(this.size.clone(), 0, 0, 1);
    [this.picture, this.shading, this.glow, new OutputPass(), this.grade].forEach((pass) => this.composer.addPass(pass));
  }

  render(scene: THREE.Scene, lens: THREE.Camera, finish: Finish): void {
    const size = this.renderer.getSize(new THREE.Vector2());
    if (!size.equals(this.size)) {
      this.size = size;
      this.composer.setSize(size.x, size.y);
    }
    Object.assign(this.picture, { scene, camera: lens });
    Object.assign(this.shading, { lens, ...finish.shading });
    Object.assign(this.glow, finish.glow);
    this.grade.uniforms.saturation.value = finish.saturation;
    this.grade.uniforms.contrast.value = finish.contrast;
    this.grade.uniforms.tint.value.set(...finish.tint);
    this.renderer.toneMappingExposure = finish.exposure;
    this.composer.render();
    this.renderer.toneMappingExposure = 1;
  }

  dispose(): void {
    this.composer.passes.forEach((pass) => pass.dispose());
    this.composer.dispose();
  }
}

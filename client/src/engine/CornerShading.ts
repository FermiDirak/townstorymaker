import * as THREE from 'three';
import { FullScreenQuad, Pass } from 'three/addons/postprocessing/Pass.js';

const VERTEX = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }`;

const DEPTH = `
  uniform sampler2D depth;
  uniform mat4 fromScreen;
  varying vec2 vUv;
  vec3 pointAt(vec2 uv) {
    vec4 point = fromScreen * vec4(vec3(uv, texture2D(depth, uv).x) * 2.0 - 1.0, 1.0);
    return point.xyz / point.w;
  }`;

const FIND_CORNERS = `
  ${DEPTH}
  uniform mat4 toScreen;
  uniform vec2 pixel;
  uniform float radius;
  const int SAMPLES = 32;
  vec3 slope(vec3 point, vec2 across) {
    vec3 ahead = pointAt(vUv + across) - point;
    vec3 behind = point - pointAt(vUv - across);
    return abs(ahead.z) < abs(behind.z) ? ahead : behind;
  }
  void main() {
    if (texture2D(depth, vUv).x > 0.99999) { gl_FragColor = vec4(1.0); return; }
    vec3 point = pointAt(vUv);
    vec3 normal = normalize(cross(slope(point, vec2(pixel.x, 0.0)), slope(point, vec2(0.0, pixel.y))));
    float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
    float hidden = 0.0;
    for (int i = 0; i < SAMPLES; i++) {
      float part = (float(i) + 0.5) / float(SAMPLES);
      float angle = float(i) * 2.3999632 + turn;
      float height = 1.0 - 2.0 * part;
      vec3 direction = vec3(sqrt(1.0 - height * height) * vec2(cos(angle), sin(angle)), height);
      direction *= sign(dot(direction, normal));
      float reach = radius * mix(0.12, 1.0, fract(part * 7.0));
      vec3 probe = point + normal * radius * 0.04 + direction * reach;
      vec4 onScreen = toScreen * vec4(probe, 1.0);
      vec3 found = pointAt(onScreen.xy / onScreen.w * 0.5 + 0.5);
      float gap = found.z - probe.z;
      hidden += step(radius * 0.03, gap) * smoothstep(0.0, 1.0, radius / max(0.0001, abs(point.z - found.z)));
    }
    gl_FragColor = vec4(vec3(1.0 - hidden / float(SAMPLES)), 1.0);
  }`;

const DARKEN_CORNERS = `
  ${DEPTH}
  uniform sampler2D picture, corners;
  uniform vec2 pixel;
  uniform float strength, radius;
  void main() {
    vec4 color = texture2D(picture, vUv);
    float here = pointAt(vUv).z;
    float total = 0.0, weights = 0.0;
    for (int x = -4; x <= 4; x++) for (int y = -4; y <= 4; y++) {
      vec2 uv = vUv + vec2(x, y) * pixel;
      float weight = max(0.0001, 1.0 - abs(pointAt(uv).z - here) / (radius * 0.5));
      total += texture2D(corners, uv).x * weight;
      weights += weight;
    }
    float light = pow(clamp(total / weights * 1.12, 0.0, 1.0), strength * 1.6);
    light = mix(light, 1.0, smoothstep(10.0, 28.0, -here));
    gl_FragColor = vec4(color.rgb * mix(vec3(0.16, 0.1, 0.2), vec3(1.0), light), color.a);
  }`;

function shader(fragmentShader: string, names: string[]): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: Object.fromEntries(names.map((name) => [name, { value: null }])),
    vertexShader: VERTEX,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
  });
}

/** Soft shadows where things meet: under chins and feet, behind furniture, along walls. Needs a depth texture. */
export default class CornerShading extends Pass {
  radius = 0.3;

  strength = 1;

  private readonly find = shader(FIND_CORNERS, ['depth', 'fromScreen', 'toScreen', 'pixel', 'radius']);

  private readonly darken = shader(
    DARKEN_CORNERS, ['depth', 'fromScreen', 'picture', 'corners', 'pixel', 'strength', 'radius'],
  );

  private readonly quad = new FullScreenQuad();

  private readonly corners = new THREE.WebGLRenderTarget(1, 1);

  constructor(public lens: THREE.Camera) {
    super();
  }

  override setSize(width: number, height: number): void {
    this.corners.setSize(width, height);
  }

  override render(
    renderer: THREE.WebGLRenderer, writeBuffer: THREE.WebGLRenderTarget, readBuffer: THREE.WebGLRenderTarget,
  ): void {
    const shared = {
      depth: readBuffer.depthTexture,
      fromScreen: this.lens.projectionMatrixInverse,
      toScreen: this.lens.projectionMatrix,
      pixel: new THREE.Vector2(1 / readBuffer.width, 1 / readBuffer.height),
      radius: this.radius,
      strength: this.strength,
      picture: readBuffer.texture,
      corners: this.corners.texture,
    };
    this.draw(renderer, this.find, shared, this.corners);
    this.draw(renderer, this.darken, shared, this.renderToScreen ? null : writeBuffer);
  }

  override dispose(): void {
    [this.find, this.darken, this.quad, this.corners].forEach((item) => item.dispose());
  }

  private draw(
    renderer: THREE.WebGLRenderer,
    material: THREE.ShaderMaterial,
    values: Record<string, unknown>,
    target: THREE.WebGLRenderTarget | null,
  ): void {
    Object.entries(material.uniforms).forEach(([name, uniform]) => { uniform.value = values[name]; });
    this.quad.material = material;
    renderer.setRenderTarget(target);
    this.quad.render(renderer);
  }
}

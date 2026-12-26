import * as THREE from 'three';

export interface Sky {
  top: string;
  horizon: string;
  cloudLight: string;
  cloudDark: string;
  /** From 0 (clear) to 1 (covered). */
  cover: number;
}

const VERTEX = `
  varying vec3 direction;
  void main() {
    direction = position;
    vec4 view = modelViewMatrix * vec4(position, 0.0);
    gl_Position = projectionMatrix * vec4(view.xyz, 1.0);
    gl_Position.z = gl_Position.w * 0.99999;
  }`;

const FRAGMENT = `
  varying vec3 direction;
  uniform vec3 top, horizon, cloudLight, cloudDark;
  uniform float cover;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float layers(vec2 p) {
    float strength = 0.5, total = 0.0;
    for (int i = 0; i < 5; i++) { total += strength * noise(p); p = p * 2.03 + 17.0; strength *= 0.5; }
    return total;
  }
  void main() {
    vec3 d = normalize(direction);
    float height = max(d.y, 0.0);
    vec3 color = mix(horizon, top, smoothstep(0.0, 0.55, height));
    vec2 p = d.xz / (height + 0.22) * 1.7 + 3.0;
    float edge = 1.0 - cover;
    float cloud = smoothstep(edge - 0.14, edge + 0.2, layers(p)) * smoothstep(0.02, 0.2, height);
    color = mix(color, mix(cloudDark, cloudLight, smoothstep(0.25, 0.75, layers(p * 1.9 + 5.0))), cloud);
    gl_FragColor = vec4(color, 1.0);
  }`;

export default function skyDome({ cover, ...colors }: Sky): THREE.Mesh {
  const uniforms = Object.fromEntries(
    Object.entries(colors).map(([name, color]) => [name, { value: new THREE.Color(color) }]),
  );
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(50, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: { ...uniforms, cover: { value: cover } }, vertexShader: VERTEX, fragmentShader: FRAGMENT,
    }),
  );
  dome.name = 'sky';
  dome.frustumCulled = false;
  dome.renderOrder = -1000;
  dome.raycast = () => {};
  return dome;
}

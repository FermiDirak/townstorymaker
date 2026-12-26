import { AdditiveBlending, CanvasTexture, Color, Group, InstancedMesh, MeshBasicMaterial, Object3D, PlaneGeometry, RingGeometry } from 'three';

type RainOptions = { random?: () => number; count?: number; width?: number; depth?: number; at?: [number, number, number]; color?: string; dryRadius?: number; hasSplashes?: boolean };

const HEIGHT = 7;
const SPLASH_SECONDS = 0.42;

function streak(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 8;
  canvas.height = 64;
  const context = canvas.getContext('2d')!;
  const fade = context.createLinearGradient(0, 0, 0, 64);
  fade.addColorStop(0, 'rgba(255,255,255,0)');
  fade.addColorStop(0.85, 'rgba(255,255,255,1)');
  fade.addColorStop(1, 'rgba(255,255,255,0.2)');
  context.fillStyle = fade;
  context.fillRect(1, 0, 6, 64);
  return new CanvasTexture(canvas);
}

/** Falling rain, with splashes where it lands. Call `fall(time)` from onFrame. */
export function rain({
  random = () => 0.5, count = 420, width = 9, depth = 7, at = [0, 0, 0], color = '#eef5ff', dryRadius = 0, hasSplashes = true,
}: RainOptions = {}) {
  const group = new Group();
  group.name = 'rain';
  group.position.set(...at);
  const drops = new InstancedMesh(
    new PlaneGeometry(0.017, 1), new MeshBasicMaterial({ map: streak(), color, transparent: true, opacity: 0.62, depthWrite: false, fog: false }), count,
  );
  const splashes = new InstancedMesh(
    new RingGeometry(0.72, 1, 20), new MeshBasicMaterial({ color: '#ffffff', transparent: true, blending: AdditiveBlending, depthWrite: false }), hasSplashes ? 90 : 0,
  );
  [drops, splashes].forEach((mesh) => {
    mesh.frustumCulled = false;
    mesh.raycast = () => {};
    group.add(mesh);
  });
  const spot = () => {
    const place = { x: (random() - 0.5) * width, z: (random() - 0.5) * depth };
    // Drops that would cross the dry patch land behind it instead.
    if (Math.abs(place.x) < dryRadius && place.z > -dryRadius) place.z = -dryRadius - random() * 2;
    return place;
  };
  const paths = Array.from({ length: count }, () => ({ ...spot(), start: random() * HEIGHT, speed: 10 + random() * 4, length: 0.3 + random() * 0.38 }));
  // Each splash moves through a few places, so the same ones never blink on and off.
  const landings = Array.from({ length: splashes.count }, () => ({ spots: Array.from({ length: 7 }, spot), offset: random(), size: 0.05 + random() * 0.07 }));
  const dummy = new Object3D();
  const glow = new Color(color);
  const fall = (time: number) => {
    paths.forEach(({ x, z, start, speed, length }, index) => {
      dummy.position.set(x, HEIGHT - ((start + time * speed) % HEIGHT), z);
      dummy.rotation.set(0, 0, 0.035);
      dummy.scale.set(1, length, 1);
      dummy.updateMatrix();
      drops.setMatrixAt(index, dummy.matrix);
    });
    landings.forEach(({ spots, offset, size }, index) => {
      const cycle = time / SPLASH_SECONDS + offset * 7;
      const age = cycle % 1;
      const { x, z } = spots[Math.floor(cycle) % spots.length];
      dummy.position.set(x, 0.022, z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.setScalar(size * (0.25 + age));
      dummy.updateMatrix();
      splashes.setMatrixAt(index, dummy.matrix);
      splashes.setColorAt(index, new Color(glow).multiplyScalar((1 - age) * 0.55));
    });
    drops.instanceMatrix.needsUpdate = true;
    splashes.instanceMatrix.needsUpdate = true;
    if (splashes.instanceColor) splashes.instanceColor.needsUpdate = true;
  };
  fall(0);
  return { group, fall };
}

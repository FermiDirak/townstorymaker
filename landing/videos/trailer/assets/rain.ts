import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from 'three';

type RainOptions = { random: () => number; count?: number; width?: number; depth?: number; at?: [number, number, number]; color?: string; dryRadius?: number };

/** Falling rain. Call `fall(time)` from onFrame. */
export function rain({ random, count = 260, width = 9, depth = 7, at = [0, 0, 0], color = '#dcefff', dryRadius = 0 }: RainOptions) {
  const HEIGHT = 7;
  const group = new Group();
  group.name = 'rain';
  group.position.set(...at);
  const geometry = new BoxGeometry(0.018, 0.34, 0.018);
  const material = new MeshBasicMaterial({ color, transparent: true, opacity: 0.75 });
  const drops = Array.from({ length: count }, () => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set((random() - 0.5) * width, 0, (random() - 0.5) * depth);
    // Drops that would cross the dry patch land behind it instead.
    if (Math.abs(mesh.position.x) < dryRadius && mesh.position.z > -dryRadius) mesh.position.z = -dryRadius - random() * 2;
    group.add(mesh);
    return { mesh, start: random() * HEIGHT, speed: 9 + random() * 3 };
  });
  const fall = (time: number) => {
    for (const { mesh, start, speed } of drops) mesh.position.y = HEIGHT - ((start + time * speed) % HEIGHT);
  };
  fall(0);
  return { group, fall };
}

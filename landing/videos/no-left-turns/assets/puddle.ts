import { MeshStandardMaterial, Shape, ShapeGeometry, type Mesh } from 'three';
import { part } from '../building/parts';

type Options = { at?: [number, number, number]; radius?: number; color?: string };

/** A shallow puddle with a wobbly edge. */
export function puddle({ at = [0, 0, 0], radius = 0.6, color = '#a9bfd6' }: Options = {}): Mesh {
  const outline = new Shape();
  for (let step = 0; step <= 40; step += 1) {
    const angle = (step / 40) * Math.PI * 2;
    const reach = radius * (0.84 + 0.12 * Math.sin(angle * 3 + at[0] * 7) + 0.07 * Math.sin(angle * 5 + at[2] * 5));
    const [x, y] = [Math.cos(angle) * reach, Math.sin(angle) * reach * 0.62];
    if (step === 0) outline.moveTo(x, y);
    else outline.lineTo(x, y);
  }
  const water = new MeshStandardMaterial({ color, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.78, depthWrite: false });
  const mesh = part(new ShapeGeometry(outline, 6), water, [at[0], at[1] + 0.012, at[2]], [-Math.PI / 2, 0, 0]);
  mesh.name = 'puddle';
  mesh.castShadow = false;
  return mesh;
}

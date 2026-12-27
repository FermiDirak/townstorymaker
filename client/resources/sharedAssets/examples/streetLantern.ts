import { CylinderGeometry, PointLight, SphereGeometry, type Group } from 'three';
import { gather, light, paint, part, rod } from 'sharedAssets/building/parts';

type Options = { at?: [number, number, number]; isBright?: boolean };

/** An old-fashioned street lantern, 3.1 tall. It lights the ground around it. */
export function streetLantern({ at, isBright = false }: Options = {}): Group {
  const iron = paint('#2e323d', 0.4);
  const group = gather('streetLantern', [
    part(new CylinderGeometry(0.14, 0.2, 0.3, 20), iron, [0, 0.15, 0]),
    part(new CylinderGeometry(0.045, 0.065, 2.3, 16), iron, [0, 1.35, 0]),
    part(new SphereGeometry(0.08, 18, 12), iron, [0, 0.36, 0]),
    part(new SphereGeometry(0.075, 18, 12), iron, [0, 2.42, 0]),
    rod(0.02, 0.4, iron, [0, 2.3, 0], [0, 0, Math.PI / 2]),
    part(new CylinderGeometry(0.19, 0.12, 0.38, 6), light('#ffdf9e', isBright ? 1.2 : 1.1), [0, 2.68, 0]),
    part(new CylinderGeometry(0.05, 0.27, 0.17, 6), iron, [0, 2.95, 0]),
    part(new CylinderGeometry(0.15, 0.1, 0.05, 6), iron, [0, 2.48, 0]),
    part(new SphereGeometry(0.045, 14, 10), iron, [0, 3.06, 0]),
  ], at);
  const glow = new PointLight('#ffc873', isBright ? 2.2 : 1.4, 6, 1.6);
  glow.position.set(0, 2.6, 0.35);
  group.add(glow);
  return group;
}

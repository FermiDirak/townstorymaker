import { CylinderGeometry, Shape, ShapeGeometry, TorusGeometry, type Group } from 'three';
import { gather, paint, part, slab } from '../building/parts';

/** The black umbrella on the sign: a scalloped top and a hooked handle. */
function umbrellaShape(): ShapeGeometry {
  const top = new Shape();
  top.moveTo(-0.45, 0);
  top.bezierCurveTo(-0.42, 0.6, 0.42, 0.6, 0.45, 0);
  for (let scallop = 0; scallop < 3; scallop += 1) {
    const right = 0.45 - scallop * 0.3;
    top.quadraticCurveTo(right - 0.15, 0.13, right - 0.3, 0);
  }
  return new ShapeGeometry(top, 24);
}

/** A big round "no umbrellas" road sign, 3 tall. */
export function banSign({ at = [0, 0, 0] as [number, number, number] } = {}): Group {
  const ink = paint('#2b2733', 0.6);
  const red = paint('#d23a34', 0.45);
  const steel = paint('#8d95a3', 0.35);
  const face = 2.2;
  return gather('banSign', [
    part(new CylinderGeometry(0.055, 0.055, 2.9, 20), steel, [0, 1.45, 0]),
    part(new CylinderGeometry(0.15, 0.22, 0.14, 24), steel, [0, 0.07, 0]),
    part(new CylinderGeometry(0.77, 0.77, 0.06, 64), paint('#fbf7ee', 0.5), [0, face, 0.09], [Math.PI / 2, 0, 0]),
    part(new TorusGeometry(0.73, 0.075, 16, 72), red, [0, face, 0.11]),
    part(umbrellaShape(), ink, [0, face - 0.02, 0.124]),
    slab([0.045, 0.42, 0.012], ink, [0, face - 0.12, 0.126]),
    slab([0.035, 0.09, 0.012], ink, [0, face + 0.43, 0.126]),
    part(new TorusGeometry(0.065, 0.0225, 10, 24, Math.PI), ink, [0.065, face - 0.33, 0.126], [Math.PI, 0, 0]),
    slab([0.12, 1.42, 0.035], red, [0, face, 0.15], [0, 0, Math.PI / 4]),
  ], at);
}

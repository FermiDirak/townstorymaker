import * as THREE from 'three';

const RADIUS = 0.2075;
const HEIGHT = 0.415;
const ROUNDING = RADIUS / 2;
const CURVE_STEPS = 16;
const FACE = { angle: 1.15, bottom: 0.035, top: 0.38 };

/** The classic head: round, curving in at the top and chin by half its radius. */
export function headShape(material: THREE.Material): THREE.Mesh {
  const steps = Array.from({ length: CURVE_STEPS + 1 }, (_, step) => (step / CURVE_STEPS) * (Math.PI / 2));
  const inner = RADIUS - ROUNDING;
  const outline = [
    new THREE.Vector2(0, 0),
    ...steps.map((angle) => new THREE.Vector2(
      inner + Math.sin(angle) * ROUNDING, ROUNDING - Math.cos(angle) * ROUNDING,
    )),
    ...steps.map((angle) => new THREE.Vector2(
      inner + Math.cos(angle) * ROUNDING, HEIGHT - ROUNDING + Math.sin(angle) * ROUNDING,
    )),
    new THREE.Vector2(0, HEIGHT),
  ];
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(outline, 64), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** A sheet that wraps around the front of the head. The picture is square when seen from the front. */
export function faceSheet(material: THREE.Material): THREE.Mesh {
  const { angle, bottom, top } = FACE;
  const geometry = new THREE.CylinderGeometry(
    RADIUS + 0.0015, RADIUS + 0.0015, top - bottom, 32, 40, true, -angle, angle * 2,
  );
  geometry.translate(0, (top + bottom) / 2, 0);
  const { position, uv } = geometry.attributes;
  const size = top - bottom;
  for (let index = 0; index < position.count; index += 1) {
    const y = position.getY(index);
    const x = position.getX(index);
    uv.setXY(index, 0.5 + x / size, (y - bottom) / size);
    const edge = Math.max(0, ROUNDING - y, y - (HEIGHT - ROUNDING));
    const pull = ROUNDING - Math.sqrt(Math.max(0, ROUNDING ** 2 - edge ** 2));
    const shrink = (RADIUS + 0.0015 - pull) / (RADIUS + 0.0015);
    position.setX(index, x * shrink);
    position.setZ(index, position.getZ(index) * shrink);
  }
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

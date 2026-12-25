import { box, cylinder } from 'townstorymaker';
import { CircleGeometry, Group, Mesh, MeshStandardMaterial, RingGeometry, Shape, ShapeGeometry, type BufferGeometry } from 'three';

function flat(geometry: BufferGeometry, color: string, z: number): Mesh {
  const mesh = new Mesh(geometry, new MeshStandardMaterial({ color }));
  mesh.position.z = z;
  return mesh;
}

/** A round "no left turn" road sign, 3 tall. */
export function noLeftSign({ at = [0, 0, 0] as [number, number, number] } = {}): Group {
  const group = new Group();
  group.name = 'noLeftSign';
  const head = new Shape();
  head.moveTo(-0.5, 0.12);
  head.lineTo(-0.16, 0.36);
  head.lineTo(-0.16, -0.12);
  const disc = new Group();
  disc.position.set(0, 2.2, 0.08);
  const slash = new Group();
  slash.add(box({ size: [0.12, 1.35, 0.02], color: '#d8352c', at: [0, -0.675, 0.05] }));
  slash.rotation.z = Math.PI / 4;
  disc.add(
    flat(new CircleGeometry(0.8, 40), '#ffffff', 0),
    flat(new RingGeometry(0.66, 0.8, 40), '#d8352c', 0.02),
    flat(new ShapeGeometry(head), '#22222a', 0.03),
    box({ size: [0.42, 0.15, 0.02], color: '#22222a', at: [0.03, 0.045, 0.02] }),
    box({ size: [0.15, 0.6, 0.02], color: '#22222a', at: [0.17, -0.4, 0.02] }),
    slash,
  );
  group.add(cylinder({ radius: 0.06, height: 2.9, color: '#8b9097' }), disc);
  group.position.set(...at);
  return group;
}

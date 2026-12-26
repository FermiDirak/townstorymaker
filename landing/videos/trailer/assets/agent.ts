import { ball, box, cylinder } from 'townstorymaker';
import { Color, Group, type Mesh, type MeshStandardMaterial } from 'three';

/** The coding agent: a small, square, very keen robot. */
export function agent({ at = [0, 0, 0] as [number, number, number], turn = 0 } = {}): Group {
  const group = new Group();
  group.name = 'agent';
  const eye = (x: number) => {
    const part = box({ size: [0.1, 0.17, 0.03], color: '#7ff0d2', at: [x, 0.97, 0.3] });
    part.traverse((child) => {
      const paint = (child as Mesh).material as MeshStandardMaterial | undefined;
      if (paint) { paint.emissive = new Color('#4fe0bd'); paint.emissiveIntensity = 0.8; }
    });
    return part;
  };
  group.add(
    box({ size: [0.24, 0.2, 0.3], color: '#33363d', round: 0.05, at: [-0.17, 0, 0] }),
    box({ size: [0.24, 0.2, 0.3], color: '#33363d', round: 0.05, at: [0.17, 0, 0] }),
    box({ size: [0.68, 0.5, 0.46], color: '#e9e6dc', round: 0.05, at: [0, 0.2, 0] }),
    box({ size: [0.86, 0.6, 0.56], color: '#e9e6dc', round: 0.05, at: [0, 0.75, 0] }),
    box({ size: [0.7, 0.42, 0.03], color: '#1f2229', round: 0.014, at: [0, 0.84, 0.28] }),
    eye(-0.16),
    eye(0.16),
    box({ size: [0.14, 0.4, 0.2], color: '#d8352c', round: 0.05, at: [-0.43, 0.27, 0] }),
    box({ size: [0.14, 0.4, 0.2], color: '#d8352c', round: 0.05, at: [0.43, 0.27, 0] }),
    cylinder({ radius: 0.025, height: 0.24, color: '#33363d', at: [0, 1.35, 0] }),
    ball({ radius: 0.07, color: '#d8352c', at: [0, 1.56, 0] }),
  );
  group.position.set(...at);
  group.rotation.y = (turn * Math.PI) / 180;
  return group;
}

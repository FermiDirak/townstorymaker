import { street } from 'townstorymaker';
import { Group, HemisphereLight, Mesh, MeshBasicMaterial, PlaneGeometry, type Scene } from 'three';
import { rain } from './rain';

type Options = { scene: Scene; random: () => number; onFrame: (draw: (time: number) => void) => void; isNight?: boolean; dryRadius?: number };

/** The street on a wet day: grey sky, falling rain, puddles. */
export function addRainyStreet({ scene, random, onFrame, isNight = false, dryRadius = 0 }: Options): Group {
  const sky = isNight ? '#1b2540' : '#a9bac6';
  const place = street();
  const drops = rain({ random, dryRadius });
  // The mood paints over scene.background, so a grey sheet stands in for the sky.
  const clouds = new Mesh(new PlaneGeometry(120, 80), new MeshBasicMaterial({ color: sky, fog: false }));
  clouds.position.z = -22;
  scene.add(place, drops.group, clouds);
  if (isNight) scene.add(new HemisphereLight('#b9c8ff', '#3a4470', 1.2));
  onFrame(drops.fall);
  return place;
}

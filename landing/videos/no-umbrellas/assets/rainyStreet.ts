import type { Group, Scene } from 'three';
import { rain } from './rain';
import { town } from './town';

type Options = { scene: Scene; random: () => number; onFrame: (draw: (time: number) => void) => void; mood: (name: 'rainy' | 'rainyNight') => void; isNight?: boolean; dryRadius?: number };

/** The street in the rain, by day or by night. It sets the shot's mood too. */
export function addRainyStreet({ scene, random, onFrame, mood, isNight = false, dryRadius = 0 }: Options): Group {
  mood(isNight ? 'rainyNight' : 'rainy');
  const place = town({ isNight });
  const drops = rain({ random, dryRadius, color: isNight ? '#a9bdf0' : '#eef5ff' });
  scene.add(place, drops.group);
  onFrame(drops.fall);
  return place;
}

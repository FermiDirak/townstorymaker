import * as THREE from 'three';
import type { MoodName } from '../../../shared/catalog';
import named from './named';

interface Mood {
  sky: string;
  ambient: [sky: string, ground: string, strength: number];
  sun: [color: string, strength: number, from: [number, number, number]];
  fog: [near: number, far: number];
}

const MOODS: Record<MoodName, Mood> = {
  day: {
    sky: '#9ad4f2', ambient: ['#dff1ff', '#a8b890', 1.5], sun: ['#fff1d6', 2.6, [5, 9, 7]], fog: [28, 70],
  },
  overcast: {
    sky: '#a9b8c2', ambient: ['#dbe6ee', '#8f9a8a', 2.1], sun: ['#e6edf2', 1.1, [3, 9, 6]], fog: [22, 60],
  },
  sunset: {
    sky: '#f6a879', ambient: ['#ffd0b0', '#8a6a78', 1.2], sun: ['#ff9d5c', 3, [-9, 4, 5]], fog: [24, 60],
  },
  night: {
    sky: '#1d2747', ambient: ['#92a3d8', '#3c4562', 1.5], sun: ['#c3d0ff', 1.7, [-5, 9, 6]], fog: [18, 50],
  },
  indoor: {
    sky: '#e9d9c2', ambient: ['#fff4e2', '#c9a886', 1.7], sun: ['#ffe9c9', 1.9, [3, 7, 8]], fog: [40, 90],
  },
  spotlight: {
    sky: '#1b171c', ambient: ['#a58fa8', '#2c2228', 0.75], sun: ['#fff0cf', 3.4, [0.5, 9, 6]], fog: [16, 40],
  },
};

const SHADOW_REACH = 9;

export default function applyMood(scene: THREE.Scene, name: MoodName): THREE.DirectionalLight {
  const {
    sky, ambient, sun, fog,
  } = named('mood', MOODS, name);
  scene.background ??= new THREE.Color(sky);
  scene.fog ??= new THREE.Fog(scene.background instanceof THREE.Color ? scene.background : sky, ...fog);
  const light = new THREE.DirectionalLight(sun[0], sun[1]);
  light.position.set(...sun[2]);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.bias = -0.0004;
  light.shadow.normalBias = 0.03;
  light.shadow.radius = 5;
  Object.assign(light.shadow.camera, {
    left: -SHADOW_REACH, right: SHADOW_REACH, top: SHADOW_REACH, bottom: -SHADOW_REACH, near: 0.5, far: 40,
  });
  scene.add(new THREE.HemisphereLight(...ambient), light, light.target);
  return light;
}

import type { SoundName } from '../../../shared/catalog';
import seededRandom from './seededRandom';

const TAU = Math.PI * 2;

type Wave = (time: number, noise: () => number) => number;

function thump(time: number, pitch: number, decay: number): number {
  if (time < 0) return 0;
  return Math.sin(TAU * pitch * time * (1 + Math.exp(-time * 40))) * Math.exp(-time * decay);
}

const SOUNDS: Record<SoundName, [seconds: number, wave: Wave]> = {
  knock: [0.7, (time, noise) => [0, 0.17, 0.34].reduce((total, start) => {
    const since = time - start;
    if (since < 0) return total;
    return total + thump(since, 190, 38) * 0.8 + noise() * Math.exp(-since * 160) * 0.3;
  }, 0)],
  pop: [0.14, (time) => Math.sin(TAU * (380 * time + 2600 * time ** 2)) * Math.exp(-time * 30) * 0.7],
  whoosh: [0.45, (time, noise) => noise() * Math.sin((Math.PI * time) / 0.45) ** 2 * 0.35],
  ding: [1.2, (time) => (
    (Math.sin(TAU * 1318 * time) + Math.sin(TAU * 2637 * time) * 0.4) * Math.exp(-time * 4) * 0.4
  )],
  boing: [0.6, (time) => (
    Math.sin(TAU * 190 * time + 9 * Math.sin(TAU * 11 * time)) * Math.exp(-time * 6) * 0.6
  )],
  thud: [0.4, (time, noise) => thump(time, 62, 14) + noise() * Math.exp(-time * 90) * 0.25],
  click: [0.05, (time, noise) => noise() * Math.exp(-time * 220) * 0.6],
  buzz: [0.9, (time) => {
    const isOn = time < 0.35 || (time > 0.5 && time < 0.85);
    return isOn ? Math.tanh(Math.sin(TAU * 165 * time) * 3) * 0.16 : 0;
  }],
};

export default function soundSamples(name: SoundName, sampleRate: number): Float32Array<ArrayBuffer> {
  const [seconds, wave] = SOUNDS[name];
  const random = seededRandom(name);
  const samples = new Float32Array(Math.ceil(seconds * sampleRate));
  let filtered = 0;
  const noise = () => {
    filtered += ((random() * 2 - 1) - filtered) * 0.45;
    return filtered;
  };
  for (let index = 0; index < samples.length; index += 1) {
    const fade = Math.min(1, (samples.length - index) / (sampleRate * 0.01));
    samples[index] = wave(index / sampleRate, noise) * fade;
  }
  return samples;
}

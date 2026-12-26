import { expect, test } from 'bun:test';
import voiceGain from '../voiceGain';

const RATE = 8000;

function tone(volume: number, pauseSeconds = 0): Float32Array {
  const spoken = Float32Array.from({ length: RATE }, (_, index) => volume * Math.sin(index * 0.6));
  const samples = new Float32Array(RATE * (1 + pauseSeconds));
  samples.set(spoken);
  return samples;
}

test('makes quiet and loud lines equally loud', () => {
  expect(0.05 * voiceGain(tone(0.05), RATE)).toBeCloseTo(0.8 * voiceGain(tone(0.8), RATE), 2);
});

test('ignores pauses', () => {
  expect(voiceGain(tone(0.2, 2), RATE)).toBeCloseTo(voiceGain(tone(0.2), RATE), 2);
});

test('never distorts a line, and leaves silence alone', () => {
  const click = tone(0.02);
  click[100] = 0.9;
  expect(0.9 * voiceGain(click, RATE)).toBeCloseTo(1, 5);
  expect(voiceGain(new Float32Array(RATE), RATE)).toBe(1);
});

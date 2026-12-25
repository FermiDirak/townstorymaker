import { expect, test } from 'bun:test';
import alignWords from '../alignWords';

const SAMPLE_RATE = 8000;

function recording(seconds: number, speech: [number, number][]): Float32Array {
  return Float32Array.from({ length: seconds * SAMPLE_RATE }, (_, index) => {
    const time = index / SAMPLE_RATE;
    const isSpeech = speech.some(([start, end]) => time >= start && time < end);
    return isSpeech ? Math.sin(index) * 0.5 : 0;
  });
}

test('skips silence at the start and lines phrases up with pauses', () => {
  const samples = recording(4, [[0.5, 1.5], [2, 3]]);
  const words = alignWords(['Hello', 'there.', 'Hello', 'there.'], samples, SAMPLE_RATE);
  expect(words[0].start).toBeCloseTo(0.5, 1);
  expect(words[1].end).toBeCloseTo(1.5, 1);
  expect(words[2].start).toBeCloseTo(2, 1);
  expect(words[3].end).toBeCloseTo(3, 1);
});

test('a pause in the middle of a phrase does not shift the next one', () => {
  const samples = recording(5, [[0, 0.8], [1, 1.8], [2.5, 2.9]]);
  const words = alignWords(['Everybody', 'understands', 'everything', 'perfectly.', 'Except', 'me.'], samples, SAMPLE_RATE);
  expect(words[4].start).toBeCloseTo(2.5, 1);
});

test('copes with fewer pauses than phrases', () => {
  const words = alignWords(['One,', 'two,', 'three.'], recording(1, [[0, 0.9]]), SAMPLE_RATE);
  expect(words).toHaveLength(3);
  expect(words[2].end).toBeCloseTo(0.9, 1);
});

test('refuses a silent recording', () => {
  expect(() => alignWords(['Hello'], recording(1, []), SAMPLE_RATE)).toThrow('The recording is silent.');
});

import { expect, test } from 'bun:test';
import describeBuild, { type BuildProgress } from '../describeBuild';

const planned: BuildProgress = {
  hasScript: true, isVoiced: false, hasAssets: false, characters: [], shotCount: 0, builtCount: 0,
};
const listed = { ...planned, shotCount: 47 };
const voiced = { ...listed, isVoiced: true };

test('follows a video from the script to the last shot', () => {
  expect(describeBuild({ ...planned, hasScript: false })).toBe(null);
  expect(describeBuild(planned)).toBe('Planning your video');
  expect(describeBuild(listed)).toBe('Recording the voices');
  expect(describeBuild(voiced)).toBe('Making the characters and places');
  const cast = { ...voiced, hasAssets: true, characters: ['Mayor', 'Grandma', 'Baker', 'Narrator'] };
  expect(describeBuild(cast)).toBe('Making the characters: Mayor, Grandma, Baker');
  expect(describeBuild({ ...cast, builtCount: 12 })).toBe('Building the shots: 12 of 47');
  expect(describeBuild({ ...cast, builtCount: 47 })).toBe(null);
});

test('is still making characters while the first shots try them out', () => {
  const tryout = { ...voiced, hasAssets: true, characters: ['Chicken'], builtCount: 2 };
  expect(describeBuild(tryout)).toBe('Making the characters: Chicken');
});

test('moves on from the voices when the agent leaves them for later', () => {
  expect(describeBuild({ ...listed, hasAssets: true })).toBe('Making the characters and places');
});

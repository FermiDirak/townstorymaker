import { expect, test } from 'bun:test';
import Script from '../Script';
import Timeline, { findCue } from '../Timeline';
import { NO_VOICE } from '../Voice';

const script = Script.parse('# No Sitting\n\nIt\'s *illegal* to sit.\n\nExcept for me. "Really?"\n');

const voice = {
  clips: [
    {
      text: "It's illegal to sit.",
      file: 'a.wav',
      words: [{ start: 0.1, end: 0.3 }, { start: 0.3, end: 0.8 }, { start: 0.8, end: 0.9 }, { start: 0.9, end: 1.2 }],
    },
    {
      text: 'Except for me. "Really?"',
      file: 'b.wav',
      words: [{ start: 0.2, end: 0.5 }, { start: 0.5, end: 0.6 }, { start: 0.6, end: 1 }, { start: 1.4, end: 2 }],
    },
  ],
  lines: [],
};

function rounded(value: number): number {
  return Math.round(value * 100) / 100;
}

test('the title is not spoken', () => {
  expect(script.title).toBe('No Sitting');
  expect(script.paragraphs).toEqual(["It's illegal to sit.", 'Except for me. "Really?"']);
});

test('matching shots have no problems, even with curly quotes', () => {
  const timeline = Timeline.build(script, [
    { id: 'a', says: 'It’s illegal' }, { id: 'b', says: 'to sit. Except for me.' }, { id: 'c', says: '“Really?”' },
  ], NO_VOICE);
  expect(timeline.problems).toEqual([]);
  expect(timeline.isFullyVoiced).toBe(false);
});

test('reports skipped, changed and missing words', () => {
  expect(Timeline.build(script, [
    { id: 'a', says: "It's illegal" }, { id: 'b', says: 'Except for you.' }, { id: 'c', says: 'Except for me.' },
  ], NO_VOICE).problems).toEqual([
    { shotId: 'b', message: 'Its words "Except for you." aren\'t next in script.md. The script continues with "to sit. Except for me. "Really?"".' },
    { shotId: 'c', message: 'Nothing covers "to sit." before this shot.' },
    { shotId: null, message: 'No shot covers the script from ""Really?"" on.' },
  ]);
});

test('a cut inside a sentence keeps the voice in one piece', () => {
  const timeline = Timeline.build(script, [
    { id: 'a', says: "It's illegal" }, { id: 'b', says: 'to sit.' },
  ], voice);
  expect(timeline.voiceSegments.map(({
    file, offset, seconds, start,
  }) => (
    [file, rounded(offset), rounded(seconds), rounded(start)]
  ))).toEqual([['a.wav', 0.1, 1.22, 0]]);
  expect(timeline.shots.map(({ start, end }) => [rounded(start), rounded(end)])).toEqual([[0, 0.7], [0.7, 1.52]]);
});

test('a hold inside a clip splits the voice and adds silence', () => {
  const timeline = Timeline.build(script, [
    { id: 'a', says: "It's illegal", hold: 1 }, { id: 'b', says: 'to sit.' },
  ], voice);
  expect(timeline.voiceSegments.map(({ offset, start }) => [rounded(offset), rounded(start)])).toEqual([[0.1, 0], [0.8, 1.7]]);
});

test('an edited paragraph stops using its old recording', () => {
  const edited = Script.parse("It's illegal to stand.\n\nExcept for me. \"Really?\"");
  const timeline = Timeline.build(edited, [{ id: 'a', says: "It's illegal to stand." }, { id: 'b', says: 'Except for me. "Really?"' }], voice);
  expect(timeline.voiceSegments.map(({ file }) => file)).toEqual(['b.wav']);
  expect(timeline.isFullyVoiced).toBe(false);
});

test('finds a cue by word and occurrence', () => {
  const shot = {
    shotId: 'a', start: 0, end: 3, firstWord: 0, words: [{ text: 'No,', start: 0, end: 1 }, { text: '"no!"', start: 2, end: 3 }],
  };
  expect(findCue(shot, 'no').start).toBe(0);
  expect(findCue(shot, 'no#2').start).toBe(2);
  expect(() => findCue(shot, 'yes')).toThrow('Shot "a" doesn\'t say "yes". Its words: no, no');
});

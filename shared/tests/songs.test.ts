import { expect, test } from 'bun:test';
import Episode from '../Episode';
import songSpans from '../songSpans';

const ids = ['start', 'middle', 'climax', 'end'];
const shots = ids.map((shotId, index) => ({
  shotId, start: index * 2, end: index * 2 + 2, firstWord: null, words: [],
}));

function parse(music: unknown[]): Episode {
  return Episode.parse(JSON.stringify({
    version: 1, title: 'Songs', music, shots: ids.map((id) => ({ id, hold: 2 })),
  }));
}

function spans(music: unknown[]): unknown[] {
  return songSpans(parse(music).songs, shots).map(({ song, start, end }) => [song, start, end]);
}

test('songs play in shot order and crossfade around the cut, and the last plays to the end', () => {
  expect(spans([{ song: 'b.mp3', from: 'climax' }, { song: 'a.mp3', from: 'start' }]))
    .toEqual([['a.mp3', 0, 4.5], ['b.mp3', 3.5, 8]]);
});

test('both songs fade for exactly as long as they overlap', () => {
  const [first, second] = songSpans(parse([{ song: 'a.mp3', from: 'start' }, { song: 'b.mp3', from: 'climax' }]).songs, shots);
  expect([first!.fadeIn, first!.fadeOut, second!.fadeIn, second!.fadeOut]).toEqual([0.5, 1, 1, 1]);
});

test('a short song gets a shorter crossfade, so its fades never collide', () => {
  const short = [[0, 2], [2, 2.4], [2.4, 6]].map(([start, end], index) => ({ ...shots[index]!, start: start!, end: end! }));
  const { songs } = parse(['start', 'middle', 'climax'].map((from) => ({ song: `${from}.mp3`, from })));
  const middle = songSpans(songs, short)[1]!;
  expect(middle.fadeIn).toBeCloseTo(0.4);
  expect(middle.start + middle.fadeIn).toBeLessThanOrEqual(middle.end - middle.fadeOut + 1e-9);
});

test('"to" stops a song early, but never past the next one', () => {
  expect(spans([{ song: 'a.mp3', from: 'start', to: 'start' }, { song: 'b.mp3', from: 'climax' }]))
    .toEqual([['a.mp3', 0, 2], ['b.mp3', 4, 8]]);
  expect(spans([{ song: 'a.mp3', from: 'start', to: 'end' }, { song: 'b.mp3', from: 'climax' }]))
    .toEqual([['a.mp3', 0, 4.5], ['b.mp3', 3.5, 8]]);
});

test('songs and the project\'s own loops share the "music" list', () => {
  const rain = { file: 'assets/rain.wav', from: 'start', to: 'end' };
  const episode = parse([rain, { song: 'a.mp3', from: 'start' }]);
  expect(episode.music).toEqual([rain]);
  expect(episode.songs).toEqual([{ song: 'a.mp3', from: 'start' }]);
});

test('explains mistakes', () => {
  expect(() => parse([{ song: 'a.mp3', from: 'nowhere' }])).toThrow('Music 1 needs "from" to be a shot ID.');
  expect(() => parse([{ song: 'a.mp3', from: 'climax', to: 'start' }])).toThrow('Music 1 ends before it starts.');
  expect(() => parse([{ song: 'a.mp3', from: 'start' }, { song: 'b.mp3', from: 'start' }]))
    .toThrow('Two songs start at the shot "start".');
});

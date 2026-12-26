import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Episode from '../Episode';
import Project from '../Project';
import Script from '../Script';
import Timeline from '../Timeline';

const script = Script.parse('Put that back. Whose is this?\n\nShe sat down.');
const word = (start: number) => ({ start, end: start + 0.4 });
const putBack = { text: 'Put that back.', file: 'voice/1.mp3', words: [word(0.2), word(0.6), word(1)] };
const whose = { text: 'Whose is this?', file: 'voice/2.mp3', words: [word(0.1), word(0.5), word(0.9)] };

function manifest(shots: unknown[]): string {
  return JSON.stringify({ version: 1, title: 'Test', shots });
}

const { shots } = Episode.parse(manifest([
  { id: 'both', lines: [{ says: putBack.text, voice: putBack.file }, { says: whose.text, voice: whose.file }] },
  { id: 'sat', says: 'She sat down.' },
]));

test('plays each line from its own recording, with a pause between them', () => {
  const { voiceSegments, shots: timed, problems } = Timeline.build(script, shots, { clips: [], lines: [putBack, whose] });
  expect(problems).toEqual([]);
  expect(voiceSegments.map(({ file }) => file)).toEqual(['voice/1.mp3', 'voice/2.mp3']);
  expect(voiceSegments[1].start - voiceSegments[0].seconds).toBeCloseTo(0.3);
  expect(timed[0].words.map(({ text }) => text)).toEqual(['Put', 'that', 'back.', 'Whose', 'is', 'this?']);
});

test('is fully voiced once every word has a recording', () => {
  const sat = { text: 'She sat down.', file: 'draft.wav', words: [word(0), word(0.4), word(0.8)] };
  const lines = [putBack, whose];
  expect(Timeline.build(script, shots, { clips: [], lines }).isFullyVoiced).toBe(false);
  const mixed = Timeline.build(script, shots, { clips: [null, sat], lines });
  expect(mixed.isFullyVoiced).toBe(true);
  expect(mixed.voiceSegments.map(({ file }) => file)).toEqual(['voice/1.mp3', 'voice/2.mp3', 'draft.wav']);
});

test('stops using a recording when its words change', () => {
  const edited = { ...putBack, text: 'Put this back.' };
  const { voiceSegments } = Timeline.build(script, shots, { clips: [], lines: [edited, whose] });
  expect(voiceSegments.map(({ file }) => file)).toEqual(['voice/2.mp3']);
});

test('forgets the timing of a recording that was replaced', () => {
  const folder = mkdtempSync(join(tmpdir(), 'tsmaker-'));
  try {
    writeFileSync(join(folder, 'episode.json'), manifest([]));
    mkdirSync(join(folder, 'voice'));
    writeFileSync(join(folder, putBack.file), 'first take');
    const project = Project.at(folder);
    project.saveVoice({ clips: [], lines: [putBack] });
    expect(project.voice.lines).toEqual([putBack]);
    writeFileSync(join(folder, putBack.file), 'second take');
    expect(project.voice.lines).toEqual([]);
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test('explains mistakes', () => {
  expect(() => Episode.parse(manifest([{ id: 'a', says: 'Hi.', lines: [{ says: 'Hi.' }] }])))
    .toThrow('Shot "a" has "lines", so put its "says" and "voice" inside them.');
  expect(() => Episode.parse(manifest([{ id: 'a', lines: [] }]))).toThrow('Shot "a" needs at least one line in its "lines".');
  expect(() => Episode.parse(manifest([{ id: 'a', voice: 'voice/a.mp3', hold: 1 }]))).toThrow('Shot "a" has a "voice", so it needs "says" with the words.');
});

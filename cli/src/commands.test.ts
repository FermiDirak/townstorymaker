import {
  afterEach, beforeEach, expect, test,
} from 'bun:test';
import {
  mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AppRequest } from '../../shared/protocol';
import CommandLine from './CommandLine';
import { commands } from './commands';

let root: string;
let requests: AppRequest[] = [];

beforeEach(() => { root = mkdtempSync(join(tmpdir(), 'tsmaker-')); });
afterEach(() => { rmSync(root, { recursive: true }); });

async function run(currentFolder: string, ...args: string[]): Promise<string> {
  const errors: string[] = [];
  requests = [];
  await new CommandLine(commands, '1.2.3', {
    currentFolder,
    app: {
      send: async (request) => {
        requests.push(request);
        return { lines: [], isSuccess: true };
      },
    },
    terminal: { print: () => {}, printProgress: () => {}, printError: (line) => errors.push(line) },
  }).run(args);
  return errors.join('\n');
}

function writeEpisode(manifest: unknown): void {
  writeFileSync(join(root, 'episode.json'), JSON.stringify(manifest));
}

test('new creates a project that other commands can use', async () => {
  expect(await run(root, 'new', 'no-sitting')).toBe('');
  const folder = join(root, 'no-sitting');
  expect(readdirSync(folder).sort()).toEqual(['.gitignore', 'AGENTS.md', 'CLAUDE.md', 'episode.json', 'references', 'script.md']);
  expect(JSON.parse(readFileSync(join(folder, 'episode.json'), 'utf8'))).toEqual({ version: 1, title: 'No Sitting', shots: [] });
  expect(await run(folder, 'check')).toBe('');
  expect(requests).toEqual([{ command: 'check', folder }]);
});

test('new leaves a folder with files in it alone', async () => {
  writeFileSync(join(root, 'notes.txt'), 'mine');
  expect(await run(root, 'new', '.')).toBe(`${root} already exists and isn't empty.`);
  expect(readdirSync(root)).toEqual(['notes.txt']);
});

test('finds the project from a folder inside it, or with --project', async () => {
  writeEpisode({ version: 1, title: 'No Sitting', shots: [] });
  const shotsFolder = join(root, 'shots');
  mkdirSync(shotsFolder);
  expect(await run(shotsFolder, 'check')).toBe('');
  expect(requests).toEqual([{ command: 'check', folder: root }]);
  expect(await run('/', 'check', '--project', root)).toBe('');
  expect(requests).toEqual([{ command: 'check', folder: root }]);
});

test('says how to start when there is no project', async () => {
  expect(await run(root, 'check')).toBe(
    `No episode.json in ${root} or any parent folder.\nRun "tsmaker new <folder>" to create a project.`,
  );
});

test('finds shots by number or ID and lists them when one is missing', async () => {
  writeEpisode({ version: 1, title: 'No Sitting', shots: [{ id: 'town-standing', says: 'In this town' }, { id: 'except-me', hold: 1 }] });
  const goToSecond = [{ command: 'go' as const, folder: root, shotId: 'except-me' }];
  expect(await run(root, 'go', '2')).toBe('');
  expect(requests).toEqual(goToSecond);
  expect(await run(root, 'go', 'except-me')).toBe('');
  expect(requests).toEqual(goToSecond);
  expect(await run(root, 'go', '3')).toBe('No shot "3". Available: 1 town-standing, 2 except-me');
});

test('play and show ask the app, and show lists its pages', async () => {
  writeEpisode({ version: 1, title: 'No Sitting', shots: [] });
  expect(await run(root, 'play')).toBe('');
  expect(requests).toEqual([{ command: 'play', folder: root }]);
  expect(await run(root, 'show', 'music')).toBe('');
  expect(requests).toEqual([{ command: 'show', folder: root, page: 'music' }]);
  expect(await run(root, 'show', 'settings')).toBe('Unknown page "settings". Available: instructions, editor, assets, music, voice');
});

test('voice says when there is no story yet', async () => {
  await run(root, 'new', 'no-sitting');
  expect(await run(join(root, 'no-sitting'), 'voice')).toBe('script.md has no story yet.');
});

test('explains what is wrong with episode.json', async () => {
  const path = join(root, 'episode.json');
  writeEpisode({ version: 2, title: 'No Sitting', shots: [] });
  expect(await run(root, 'check')).toBe(`Can't read ${path}: It was made with a newer TownStorymaker Studio. Please update the app.`);
  writeEpisode({ version: 1, title: 'No Sitting', shots: [{ id: 'a', hold: 1 }, { id: 'a', hold: 1 }] });
  expect(await run(root, 'check')).toBe(`Can't read ${path}: Two shots have the ID "a".`);
});

test('look asks for one moment, a strip, or every shot', async () => {
  writeEpisode({ version: 1, title: 'No Sitting', shots: [{ id: 'a', says: 'In this town' }] });
  const look = { command: 'look' as const, folder: root };
  await run(root, 'look', '1', '--at', 'town');
  expect(requests).toEqual([{
    ...look, shotId: 'a', at: 'town', isStrip: false,
  }]);
  await run(root, 'look', 'a', '--strip');
  expect(requests).toEqual([{
    ...look, shotId: 'a', at: null, isStrip: true,
  }]);
  await run(root, 'look');
  expect(requests).toEqual([{
    ...look, shotId: null, at: null, isStrip: false,
  }]);
  expect(await run(root, 'look', '--strip')).toBe('--at and --strip need a shot.');
});

test('voice runs the configured command only for paragraphs that changed', async () => {
  const voice = { command: 'cat {input} > {output}' };
  writeEpisode({
    version: 1, title: 'No Sitting', shots: [], voice,
  });
  writeFileSync(join(root, 'script.md'), '# No Sitting\n\nOne.\n\nTwo.\n');
  expect(await run(root, 'voice')).toBe('');
  const [first] = requests;
  if (first.command !== 'align') throw new Error('Expected an align request.');
  expect(first.files.map((file) => readFileSync(join(root, file!), 'utf8'))).toEqual(['One.', 'Two.']);

  writeFileSync(join(root, first.files[0]!), 'kept');
  writeFileSync(join(root, 'script.md'), '# No Sitting\n\nOne.\n\nThree.\n');
  await run(root, 'voice');
  const [second] = requests;
  if (second.command !== 'align') throw new Error('Expected an align request.');
  expect(second.files.map((file) => readFileSync(join(root, file!), 'utf8'))).toEqual(['kept', 'Three.']);
});

test('voice reports what the command said when it fails', async () => {
  writeEpisode({
    version: 1, title: 'No Sitting', shots: [], voice: { command: process.platform === 'win32' ? 'echo no key>&2& exit 3& {input} {output}' : 'echo no key >&2; exit 3; {input} {output}' },
  });
  writeFileSync(join(root, 'script.md'), 'One.');
  expect(await run(root, 'voice')).toBe('The voice command failed (exit 3).\nno key');
  expect(requests).toEqual([]);
});

test('voice skips paragraphs whose lines all have recordings', async () => {
  writeEpisode({
    version: 1,
    title: 'No Sitting',
    voice: { command: 'cat {input} > {output}' },
    shots: [
      { id: 'a', says: 'One.', voice: 'voice/a.mp3' },
      { id: 'b', lines: [{ says: 'Two.', voice: 'voice/b-1.mp3' }, { says: 'Three.' }] },
    ],
  });
  writeFileSync(join(root, 'script.md'), 'One.\n\nTwo. Three.');
  expect(await run(root, 'voice')).toBe('');
  const [request] = requests;
  if (request.command !== 'align') throw new Error('Expected an align request.');
  expect(request.files[0]).toBeNull();
  expect(readFileSync(join(root, request.files[1]!), 'utf8')).toBe('Two. Three.');
});

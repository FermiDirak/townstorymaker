import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { shellScript, windowsScript } from '../../client/src/main/commandScripts';
import Episode from '../Episode';
import Project from '../Project';

let folder: string;
beforeEach(() => { folder = mkdtempSync(join(tmpdir(), 'tsmaker-')); });
afterEach(() => { rmSync(folder, { recursive: true }); });

test('reads files with the mark that some Windows tools add', () => {
  writeFileSync(join(folder, 'episode.json'), `\uFEFF${Episode.starter('No Sitting')}`);
  writeFileSync(join(folder, 'script.md'), '\uFEFF# No Sitting\r\n\r\nOne.\r\n\r\nTwo.\r\n');
  const { episode, script } = Project.at(folder);
  expect(episode.title).toBe('No Sitting');
  expect(script.title).toBe('No Sitting');
  expect(script.paragraphs).toEqual(['One.', 'Two.']);
});

test('keeps the user\'s name out of the Windows command', () => {
  const app = 'C:\\Users\\José\\AppData\\Local\\Programs\\100% Studio\\Studio.exe';
  const script = windowsScript('C:\\Users\\José\\.tsmaker\\bin', [['ELECTRON_RUN_AS_NODE', '1'], ['TSMAKER_APP', app]], [app]);
  const path = '%~dp0..\\..\\AppData\\Local\\Programs\\100%% Studio\\Studio.exe';
  expect(script.split('\r\n')).toEqual([
    '@echo off', 'setlocal', 'set "ELECTRON_RUN_AS_NODE=1"', `set "TSMAKER_APP=${path}"`, `"${path}" %*`, '',
  ]);
});

test('uses the full path when the app is on another drive', () => {
  expect(windowsScript('C:\\Users\\Jo\\.tsmaker\\bin', [], ['D:\\Studio.exe'])).toContain('"D:\\Studio.exe" %*');
});

test('quotes paths in the Mac command', () => {
  expect(shellScript([], ["/Users/jo/Jo's apps/Studio"])).toContain(`exec '/Users/jo/Jo'\\''s apps/Studio' "$@"`);
});

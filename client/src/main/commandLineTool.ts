import { app } from 'electron';
import { chmodSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { studioHome } from '../../../shared/protocol';
import replaceFile from './replaceFile';

const IS_WINDOWS = process.platform === 'win32';

function shellScript(settings: [string, string][], command: string[]): string {
  const quote = (text: string) => `'${text.replace(/'/g, "'\\''")}'`;
  return [
    '#!/bin/sh',
    ...settings.map(([name, value]) => `export ${name}=${quote(value)}`),
    `exec ${command.map(quote).join(' ')} "$@"`,
    '',
  ].join('\n');
}

function windowsScript(settings: [string, string][], command: string[]): string {
  const escape = (text: string) => text.replace(/%/g, '%%');
  return [
    '@echo off',
    'setlocal',
    ...settings.map(([name, value]) => `set "${name}=${escape(value)}"`),
    `${command.map((part) => `"${escape(part)}"`).join(' ')} %*`,
    '',
  ].join('\r\n');
}

/**
 * Puts the tsmaker command in ~/.tsmaker/bin, so agents can use it without the user installing anything.
 * It runs on the app's own copy of Node. The app may have moved, so this happens at every start.
 */
export default function addCommandLineTool(): void {
  const folder = join(studioHome(), 'bin');
  const { TSMAKER_HOME } = process.env;
  const settings: [string, string][] = [
    ['ELECTRON_RUN_AS_NODE', '1'],
    ['TSMAKER_APP', process.execPath],
  ];
  if (!app.isPackaged) settings.push(['TSMAKER_APP_FOLDER', app.getAppPath()]);
  if (TSMAKER_HOME) settings.push(['TSMAKER_HOME', TSMAKER_HOME]);
  const command = [process.execPath, join(import.meta.dirname, 'tsmaker.js')];

  mkdirSync(folder, { recursive: true });
  // Some agents on Windows use Git Bash, which needs the first one.
  const script = join(folder, 'tsmaker');
  replaceFile(script, shellScript(settings, command));
  chmodSync(script, 0o755);
  if (IS_WINDOWS) replaceFile(`${script}.cmd`, windowsScript(settings, command));
}

import { win32 } from 'node:path';

type Setting = [name: string, value: string];

export function shellScript(settings: Setting[], command: string[]): string {
  const quote = (text: string) => `'${text.replace(/'/g, "'\\''")}'`;
  return [
    '#!/bin/sh',
    ...settings.map(([name, value]) => `export ${name}=${quote(value)}`),
    `exec ${command.map(quote).join(' ')} "$@"`,
    '',
  ].join('\n');
}

/**
 * Windows can misread accented letters in a script, such as the ones in a user's name. So paths start
 * from the script's own folder, which Windows fills in as %~dp0.
 */
export function windowsScript(folder: string, settings: Setting[], command: string[]): string {
  const escape = (text: string) => {
    const path = win32.isAbsolute(text) ? win32.relative(folder, text) : text;
    const start = path !== text && !win32.isAbsolute(path) ? '%~dp0' : '';
    return start + path.replace(/%/g, '%%');
  };
  return [
    '@echo off',
    'setlocal',
    ...settings.map(([name, value]) => `set "${name}=${escape(value)}"`),
    `${command.map((part) => `"${escape(part)}"`).join(' ')} %*`,
    '',
  ].join('\r\n');
}

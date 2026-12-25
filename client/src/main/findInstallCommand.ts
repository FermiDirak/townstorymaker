import { app } from 'electron';
import { spawn } from 'node:child_process';
import { join } from 'node:path';

const LOOKUP_TIMEOUT_MS = 5000;

function isCommandMissing(): Promise<boolean> {
  const [program, args] = process.platform === 'win32'
    ? ['where', ['tsmaker']]
    : [process.env.SHELL ?? '/bin/zsh', ['-ilc', 'command -v tsmaker']];
  return new Promise((resolve) => {
    const lookup = spawn(program, args, {
      detached: process.platform !== 'win32',
      stdio: 'ignore',
      timeout: LOOKUP_TIMEOUT_MS,
      windowsHide: true,
    });
    lookup.on('error', () => resolve(false));
    lookup.on('exit', (exitCode) => resolve(exitCode !== null && exitCode !== 0));
  });
}

export default async function findInstallCommand(): Promise<string | null> {
  if (!await isCommandMissing()) return null;
  const cliFolder = join(app.getAppPath(), '..', 'cli');
  return `cd "${cliFolder}" && bun install && bun run build && bun run add-command`;
}

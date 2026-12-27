import { createHash } from 'node:crypto';
import { homedir } from 'node:os';
import { join } from 'node:path';

/** The places in the app that an agent can take the user to. */
export const APP_PAGES = ['instructions', 'editor', 'assets', 'music', 'voice'] as const;

export type AppPage = (typeof APP_PAGES)[number];

export type AppRequest =
  | { command: 'open'; folder: string }
  | { command: 'go'; folder: string; shotId: string }
  | { command: 'play'; folder: string }
  | { command: 'show'; folder: string; page: AppPage }
  | { command: 'where'; folder: string }
  | { command: 'look'; folder: string; shotId: string | null; at: string | null; isStrip: boolean }
  | { command: 'align'; folder: string; files: (string | null)[] }
  | { command: 'music' }
  | { command: 'check'; folder: string }
  | { command: 'render'; folder: string; outputPath: string };

export type AppMessage =
  | { type: 'progress'; line: string }
  | { type: 'result'; lines: string[]; isSuccess: boolean }
  | { type: 'error'; message: string };

export function studioHome(): string {
  return process.env.TSMAKER_HOME ?? join(homedir(), '.tsmaker');
}

/**
 * Where the app listens on Windows. An agent's sandbox can run as another Windows user, who'd work out
 * a different name, so the command gets this from the app.
 */
export function pipeName(): string {
  return process.env.TSMAKER_PIPE ?? `tsmaker-${createHash('sha256').update(studioHome()).digest('hex').slice(0, 16)}`;
}

export function socketPath(): string {
  if (process.platform === 'win32') return `\\\\.\\pipe\\${pipeName()}`;
  return join(studioHome(), 'app.sock');
}

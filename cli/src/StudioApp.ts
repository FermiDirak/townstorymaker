import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createConnection, type Socket } from 'node:net';
import { join, resolve } from 'node:path';
import { socketPath, type AppMessage, type AppRequest } from '../../shared/protocol';

export interface AppResult {
  lines: string[];
  isSuccess: boolean;
}

/** The first start on a slow computer takes a while, because its antivirus checks every file. */
const START_TIMEOUT_MS = 45_000;
const RETRY_MS = 150;

function connect(): Promise<Socket> {
  return new Promise((resolvePromise, reject) => {
    const socket = createConnection(socketPath());
    socket.once('connect', () => resolvePromise(socket));
    socket.once('error', reject);
  });
}

/** Returns null if the app isn't running. */
async function connectIfRunning(): Promise<Socket | null> {
  try {
    return await connect();
  } catch (error) {
    if (!['EPERM', 'EACCES'].includes((error as NodeJS.ErrnoException).code ?? '')) return null;
    throw new Error("Your sandbox won't let tsmaker reach TownStorymaker Studio. Ask for permission to run this command outside the sandbox.");
  }
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolvePromise) => { setTimeout(resolvePromise, milliseconds); });
}

export default class StudioApp {
  constructor(private readonly onProgress: (line: string) => void) {}

  async send(request: AppRequest): Promise<AppResult> {
    const socket = await StudioApp.reach();
    return new Promise((resolvePromise, reject) => {
      let received = '';
      socket.setEncoding('utf8');
      socket.on('data', (text: string) => {
        received += text;
        const lines = received.split('\n');
        received = lines.pop()!;
        lines.forEach((line) => {
          const message = JSON.parse(line) as AppMessage;
          if (message.type === 'progress') this.onProgress(message.line);
          else if (message.type === 'error') reject(new Error(message.message));
          else resolvePromise(message);
        });
      });
      socket.on('error', reject);
      socket.on('close', () => reject(new Error('TownStorymaker Studio closed before it finished. Try again.')));
      socket.write(`${JSON.stringify(request)}\n`);
    });
  }

  private static async reach(): Promise<Socket> {
    const running = await connectIfRunning();
    if (running) return running;
    StudioApp.launch();
    const deadline = Date.now() + START_TIMEOUT_MS;
    while (Date.now() < deadline) {
      await delay(RETRY_MS);
      const socket = await connectIfRunning();
      if (socket) return socket;
    }
    throw new Error("TownStorymaker Studio didn't start. If you're in a sandbox, ask for permission to run this command outside it. If that isn't it, ask the user to open the app, then try again.");
  }

  private static launch(): void {
    const [executable, ...args] = StudioApp.launchCommand();
    const env = { ...process.env };
    delete env.ELECTRON_RUN_AS_NODE;
    spawn(executable, [...args, '--background'], { detached: true, stdio: 'ignore', env }).unref();
  }

  private static launchCommand(): string[] {
    const { TSMAKER_APP: app, TSMAKER_APP_FOLDER: folder } = process.env;
    if (app) return folder ? [app, folder] : [app];
    const client = resolve(import.meta.dirname, '../../client');
    const electron = join(client, 'node_modules/electron');
    if (!existsSync(join(electron, 'path.txt')) || !existsSync(join(client, 'out/main/index.js'))) {
      throw new Error('TownStorymaker Studio isn\'t built. Run "bun install && bun run build" in the client folder.');
    }
    return [join(electron, 'dist', readFileSync(join(electron, 'path.txt'), 'utf8')), client];
  }
}

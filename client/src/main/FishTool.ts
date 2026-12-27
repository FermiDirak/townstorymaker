import {
  execFile, spawn, type ChildProcess,
} from 'node:child_process';
import { homedir } from 'node:os';
import { delimiter, join } from 'node:path';
import { FishStatus } from '../bridge/fishVoice';

const IS_WINDOWS = process.platform === 'win32';
const CHECK_TIMEOUT_MS = 15_000;
const INSTALL_TIMEOUT_MS = 180_000;
const SIGN_IN_TIMEOUT_MS = 600_000;
const NOT_INSTALLED = 127;
const NOT_SIGNED_IN = 3;

const MAC_CHECK = `
PATH="$PATH:$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin"
command -v fishaudio || exit ${NOT_INSTALLED}
fishaudio auth status >/dev/null 2>&1 && exit 0
fishaudio auth key-info >/dev/null 2>&1
`;
const MAC_INSTALL = 'installer=$(curl -fsSL https://fish.audio/install.sh) && sh -c "$installer"';
const WINDOWS_INSTALL = '& ([scriptblock]::Create((irm https://fish.audio/install.ps1)))';

interface Finished {
  code: number | null;
  output: string;
}

function run(command: string, args: string[], timeout: number, env: NodeJS.ProcessEnv = {}): Promise<Finished> {
  return new Promise((resolve) => {
    const child = execFile(command, args, {
      env: { ...process.env, ...env }, timeout, windowsHide: true,
    }, (error, output) => {
      if (!error) resolve({ code: 0, output });
      else if (error.code === 'ENOENT') resolve({ code: NOT_INSTALLED, output });
      else resolve({ code: typeof error.code === 'number' ? error.code : null, output });
    });
    child.stdin?.end();
  });
}

/** Fish Audio's own tool. It does the signing in, so this app never sees the user's password or key. */
export default class FishTool {
  private path = join(homedir(), '.local', 'bin', IS_WINDOWS ? 'fishaudio.exe' : 'fishaudio');

  private signingIn: ChildProcess | null = null;

  async check(): Promise<FishStatus> {
    switch (IS_WINDOWS ? await this.checkOnWindows() : await this.checkOnMac()) {
      case 0: return FishStatus.Ready;
      case NOT_INSTALLED: return FishStatus.NotInstalled;
      case NOT_SIGNED_IN: return FishStatus.SignedOut;
      default: return FishStatus.Unreachable;
    }
  }

  async install(): Promise<FishStatus> {
    if (IS_WINDOWS) await run('powershell', ['-NoProfile', '-Command', WINDOWS_INSTALL], INSTALL_TIMEOUT_MS);
    else await run('/bin/sh', ['-c', MAC_INSTALL], INSTALL_TIMEOUT_MS);
    return this.check();
  }

  /** Opens Fish's page in the browser, and waits until the user has signed in there. */
  async signIn(): Promise<FishStatus> {
    this.stop();
    // The tool only signs in from a terminal: a hidden one on a Mac, and its own window on Windows.
    const child = IS_WINDOWS
      // Windows needs the quotes around the window's title, and Node would drop them.
      ? spawn('cmd', [`/c start "Fish Audio" /wait "${this.path}" auth login`], { stdio: 'ignore', windowsHide: true, windowsVerbatimArguments: true })
      : spawn('/usr/bin/script', ['-q', '/dev/null', this.path, 'auth', 'login'], { stdio: 'ignore' });
    this.signingIn = child;
    const timer = setTimeout(() => FishTool.end(child), SIGN_IN_TIMEOUT_MS);
    await new Promise<void>((resolve) => {
      child.on('error', () => resolve());
      child.on('close', () => resolve());
    });
    clearTimeout(timer);
    if (this.signingIn === child) this.signingIn = null;
    return this.check();
  }

  stop(): void {
    if (this.signingIn) FishTool.end(this.signingIn);
    this.signingIn = null;
  }

  private static end(child: ChildProcess): void {
    // On Windows, `kill` would leave the sign-in window open.
    if (IS_WINDOWS && child.pid) void run('taskkill', ['/pid', String(child.pid), '/t', '/f'], CHECK_TIMEOUT_MS);
    else child.kill();
  }

  private async checkOnMac(): Promise<number | null> {
    // The user's own shell knows where the tool is, and any API key they set there.
    const shell = process.env.SHELL ?? '/bin/zsh';
    const { code, output } = await run(
      shell, ['-ilc', '/bin/sh -c "$TSMAKER_CHECK"'], CHECK_TIMEOUT_MS, { TSMAKER_CHECK: MAC_CHECK },
    );
    const path = output.split('\n').findLast((line) => line.endsWith('/fishaudio'));
    if (path) this.path = path;
    return code;
  }

  private async checkOnWindows(): Promise<number | null> {
    const PATH = [process.env.PATH, join(homedir(), '.local', 'bin')].join(delimiter);
    const { code } = await run('fishaudio.exe', ['auth', 'status'], CHECK_TIMEOUT_MS, { PATH });
    if (code !== NOT_SIGNED_IN) return code;
    return (await run('fishaudio.exe', ['auth', 'key-info'], CHECK_TIMEOUT_MS, { PATH })).code;
  }
}

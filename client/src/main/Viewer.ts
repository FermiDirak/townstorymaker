import {
  app, dialog, ipcMain, shell, type BrowserWindow, type IpcMainEvent,
} from 'electron';
import {
  existsSync, readFileSync, watch, writeFileSync, type FSWatcher,
} from 'node:fs';
import { basename, join, sep } from 'node:path';
import {
  Channel, type ExportStatus, type ProjectSnapshot, type ProjectUpdate, type ViewerPosition,
} from '../bridge/bridge';
import Project from '../../../shared/Project';
import errorMessage from '../../../shared/errorMessage';
import type ProjectAssets from './ProjectAssets';
import type RenderWorker from './RenderWorker';
import loadSnapshot from './loadSnapshot';
import openWindow from './openWindow';

const RELOAD_DELAY_MS = 150;
const SETTLE_TIMEOUT_MS = 10_000;
const SETTLE_POLL_MS = 30;
const IGNORED_PATHS = ['renders', '.git', 'node_modules', join('.tsmaker', 'looks'), join('.tsmaker', 'voice')];

function isIgnored(path: string): boolean {
  return IGNORED_PATHS.some((ignored) => path === ignored || path.startsWith(ignored + sep));
}

export default class Viewer {
  position: ViewerPosition | null = null;

  folder: string | null = null;

  private window: BrowserWindow | null = null;

  private isStarted = false;

  private watcher: FSWatcher | null = null;

  private reloadTimer: ReturnType<typeof setTimeout> | undefined;

  private lastUpdate: ProjectUpdate | null = null;

  private loadCount = 0;

  private pendingShotId: string | null = null;

  private exportPath: string | null = null;

  constructor(private readonly assets: ProjectAssets, private readonly worker: RenderWorker) {
    this.listen(Channel.ViewerStart, () => {
      this.isStarted = true;
      if (this.lastUpdate) this.send(Channel.Project, this.lastUpdate);
      this.sendPendingShot();
    });
    this.listen(Channel.Position, (position: ViewerPosition) => { this.position = position; });
    this.listen(Channel.ChooseProject, () => void this.chooseProject());
    this.listen(Channel.ExportVideo, () => void this.exportVideo());
    this.listen(Channel.ShowExport, () => {
      if (this.exportPath) shell.showItemInFolder(this.exportPath);
    });
  }

  get isOpen(): boolean {
    return this.window !== null;
  }

  show(): void {
    if (this.window) {
      if (this.window.isMinimized()) this.window.restore();
      this.window.show();
      return;
    }
    void app.dock?.show();
    const window = openWindow('viewer', {
      width: 1280,
      height: 860,
      minWidth: 900,
      minHeight: 600,
      title: 'TownStorymaker Studio',
      backgroundColor: '#23272e',
      titleBarStyle: 'hiddenInset',
      trafficLightPosition: { x: 14, y: 14 },
    });
    this.window = window;
    window.once('ready-to-show', () => window.show());
    window.on('closed', () => {
      this.window = null;
      this.isStarted = false;
      this.position = null;
      if (process.platform !== 'darwin') app.quit();
    });
  }

  async open(folder: string): Promise<void> {
    if (folder !== this.folder) {
      this.folder = folder;
      this.position = null;
      this.pendingShotId = null;
      this.watcher?.close();
      this.watcher = watch(folder, { recursive: true }, (_event, path) => {
        if (path && isIgnored(path)) return;
        clearTimeout(this.reloadTimer);
        this.reloadTimer = setTimeout(() => void this.reload(), RELOAD_DELAY_MS);
      });
      this.watcher.on('error', () => this.watcher?.close());
      writeFileSync(this.lastProjectPath, folder);
      this.send(Channel.ExportStatus, { state: 'idle' });
      await this.reload();
    }
    this.show();
  }

  openLastProject(): void {
    if (existsSync(this.lastProjectPath)) {
      const folder = readFileSync(this.lastProjectPath, 'utf8');
      if (existsSync(join(folder, 'episode.json'))) {
        void this.open(folder);
        return;
      }
    }
    this.show();
  }

  async go(shotId: string): Promise<void> {
    this.pendingShotId = shotId;
    this.sendPendingShot();
    await this.settle(() => this.position?.shotId === shotId);
  }

  async settle(isSettled = () => this.position !== null): Promise<void> {
    const deadline = Date.now() + SETTLE_TIMEOUT_MS;
    while (!isSettled()) {
      if (Date.now() > deadline) throw new Error("The app window didn't respond. Close it and try again.");
      await new Promise((resolve) => { setTimeout(resolve, SETTLE_POLL_MS); });
    }
  }

  private get lastProjectPath(): string {
    return join(app.getPath('userData'), 'last-project.txt');
  }

  private async reload(): Promise<void> {
    const folder = this.folder!;
    this.loadCount += 1;
    const load = this.loadCount;
    let update: ProjectUpdate;
    try {
      update = { folder, snapshot: await loadSnapshot(folder, this.assets), error: null };
    } catch (error) {
      update = { folder, snapshot: null, error: errorMessage(error) };
    }
    if (load !== this.loadCount) return;
    this.lastUpdate = update;
    this.send(Channel.Project, update);
    this.sendPendingShot();
  }

  private sendPendingShot(): void {
    if (!this.isStarted || this.pendingShotId === null || !this.lastUpdate?.snapshot) return;
    this.send(Channel.Go, this.pendingShotId);
    this.pendingShotId = null;
  }

  private async chooseProject(): Promise<void> {
    const { filePaths: [folder] } = await dialog.showOpenDialog(this.window!, {
      title: 'Open a project', properties: ['openDirectory'],
    });
    if (!folder) return;
    if (existsSync(join(folder, 'episode.json'))) await this.open(folder);
    else dialog.showErrorBox('That folder is not a project', 'Pick a folder with an episode.json in it.');
  }

  private async exportVideo(): Promise<void> {
    const snapshot: ProjectSnapshot | null | undefined = this.lastUpdate?.snapshot;
    if (!snapshot) return;
    const report = (status: ExportStatus) => this.send(Channel.ExportStatus, status);
    report({ state: 'exporting', percent: 0 });
    try {
      const outputPath = Project.at(snapshot.folder).renderPath;
      await this.worker.render(snapshot, outputPath, (percent) => report({ state: 'exporting', percent }));
      this.exportPath = outputPath;
      report({ state: 'done', fileName: basename(outputPath) });
    } catch (error) {
      report({ state: 'failed', message: errorMessage(error) });
    }
  }

  private send(channel: Channel, value: unknown): void {
    if (this.isStarted) this.window?.webContents.send(channel, value);
  }

  private listen<T>(channel: Channel, listener: (value: T) => void): void {
    ipcMain.on(channel, ({ sender }: IpcMainEvent, value: T) => {
      if (sender === this.window?.webContents) listener(value);
    });
  }
}

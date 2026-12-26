import {
  app, dialog, ipcMain, shell, type BrowserWindow, type IpcMainEvent,
} from 'electron';
import {
  existsSync, watch, type FSWatcher,
} from 'node:fs';
import {
  basename, dirname, join, sep,
} from 'node:path';
import {
  Channel, type ExportStatus, type ProjectUpdate, type RecentProject, type ViewerPosition,
} from '../bridge/bridge';
import Project from '../../../shared/Project';
import errorMessage from '../../../shared/errorMessage';
import starterFiles from '../../../shared/starter/starterFiles';
import attempt from './attempt';
import type ProjectAssets from './ProjectAssets';
import type RecentProjects from './RecentProjects';
import type RenderWorker from './RenderWorker';
import loadLibrary from './loadLibrary';
import loadSnapshot from './loadSnapshot';
import openWindow from './openWindow';
import { createSharedAssets, sharedAssetsFolder } from './sharedAssets';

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

  onChange: () => void = () => {};

  private window: BrowserWindow | null = null;

  private isStarted = false;

  private watchers: FSWatcher[] = [];

  private reloadTimer: ReturnType<typeof setTimeout> | undefined;

  private lastUpdate: ProjectUpdate | null = null;

  private loadCount = 0;

  private pendingShotId: string | null = null;

  private exportPath: string | null = null;

  private isExporting = false;

  constructor(
    private readonly assets: ProjectAssets,
    private readonly worker: RenderWorker,
    private readonly recentProjects: RecentProjects,
  ) {
    this.listen(Channel.ViewerStart, () => {
      this.isStarted = true;
      if (this.lastUpdate) this.send(Channel.Project, this.lastUpdate);
      this.sendRecentProjects();
      this.pendingShotId ??= this.position?.shotId ?? null;
      this.sendPendingShot();
    });
    this.listen(Channel.Position, (position: ViewerPosition) => {
      if (position.folder === this.folder) this.position = position;
    });
    this.listen(Channel.CreateProject, () => void attempt(() => this.createProject()));
    this.listen(Channel.ChooseProject, () => void attempt(() => this.chooseProject()));
    this.listen(Channel.OpenRecentProject, (folder: string) => {
      if (this.recentProjects.folders.includes(folder)) void attempt(() => this.open(folder));
    });
    this.listen(Channel.ExportVideo, () => void this.exportVideo());
    this.listen(Channel.ShowExport, () => this.showExport());
  }

  get isOpen(): boolean {
    return this.window !== null;
  }

  get isExportable(): boolean {
    const snapshot = this.lastUpdate?.snapshot;
    return !this.isExporting && Object.keys(snapshot?.shots ?? {}).length > 0;
  }

  get isExported(): boolean {
    return this.exportPath !== null;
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
      this.reset();
      this.folder = folder;
      createSharedAssets();
      this.watchers = [folder, sharedAssetsFolder()].map((path) => this.watch(path));
      this.recentProjects.add(folder);
      await this.reload();
    }
    this.show();
  }

  closeProject(): void {
    this.reset();
    this.send(Channel.Project, null);
    this.sendRecentProjects();
    this.onChange();
  }

  clearRecentProjects(): void {
    this.recentProjects.clear();
    this.sendRecentProjects();
    this.onChange();
  }

  async chooseProject(): Promise<void> {
    this.show();
    const { filePaths: [folder] } = await dialog.showOpenDialog(this.window!, {
      title: 'Open a project', defaultPath: this.projectsFolder, properties: ['openDirectory'],
    });
    if (!folder) return;
    if (existsSync(join(folder, 'episode.json'))) await this.open(folder);
    else dialog.showErrorBox('That folder is not a project', 'Pick a folder with an episode.json in it.');
  }

  async createProject(): Promise<void> {
    this.show();
    const { filePath } = await dialog.showSaveDialog(this.window!, {
      title: 'New project',
      nameFieldLabel: 'Name:',
      buttonLabel: 'Create',
      defaultPath: join(this.projectsFolder, 'my-story'),
    });
    if (filePath) await this.open(Project.create(filePath, starterFiles).folder);
  }

  async openScript(): Promise<void> {
    const problem = await shell.openPath(join(this.folder!, 'script.md'));
    if (problem) throw new Error(problem);
  }

  showProjectFolder(): void {
    shell.showItemInFolder(join(this.folder!, 'episode.json'));
  }

  async showSharedAssets(): Promise<void> {
    createSharedAssets();
    const problem = await shell.openPath(sharedAssetsFolder());
    if (problem) throw new Error(problem);
  }

  showExport(): void {
    if (this.exportPath) shell.showItemInFolder(this.exportPath);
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

  private get projectsFolder(): string {
    const folder = this.folder ?? this.recentProjects.folders[0];
    return folder === undefined ? app.getPath('documents') : dirname(folder);
  }

  private watch(folder: string): FSWatcher {
    const watcher = watch(folder, { recursive: true }, (_event, path) => {
      if (path && isIgnored(path)) return;
      clearTimeout(this.reloadTimer);
      this.reloadTimer = setTimeout(() => void this.reload(), RELOAD_DELAY_MS);
    });
    watcher.on('error', () => watcher.close());
    return watcher;
  }

  private reset(): void {
    this.watchers.forEach((watcher) => watcher.close());
    this.watchers = [];
    clearTimeout(this.reloadTimer);
    this.loadCount += 1;
    this.folder = null;
    this.position = null;
    this.lastUpdate = null;
    this.pendingShotId = null;
    this.exportPath = null;
    this.send(Channel.ExportStatus, { state: 'idle' });
  }

  private async reload(): Promise<void> {
    const folder = this.folder!;
    this.loadCount += 1;
    const load = this.loadCount;
    const [library, project] = await Promise.all([
      loadLibrary(folder, this.assets),
      loadSnapshot(folder, this.assets).then(
        (snapshot) => ({ snapshot, error: null }),
        (error) => ({ snapshot: null, error: errorMessage(error) }),
      ),
    ]);
    if (load !== this.loadCount) return;
    this.lastUpdate = { folder, library, ...project };
    this.send(Channel.Project, this.lastUpdate);
    this.sendPendingShot();
    this.onChange();
  }

  private sendRecentProjects(): void {
    const home = app.getPath('home') + sep;
    this.send(Channel.RecentProjects, this.recentProjects.folders.map((folder): RecentProject => ({
      folder,
      name: basename(folder),
      location: dirname(folder).replace(home, `~${sep}`),
    })));
  }

  private sendPendingShot(): void {
    if (!this.isStarted || this.pendingShotId === null || !this.lastUpdate?.snapshot) return;
    this.send(Channel.Go, this.pendingShotId);
    this.pendingShotId = null;
  }

  async exportVideo(): Promise<void> {
    const snapshot = this.lastUpdate?.snapshot;
    if (!snapshot || !this.isExportable) return;
    const report = (status: ExportStatus) => {
      if (snapshot.folder === this.folder) this.send(Channel.ExportStatus, status);
    };
    this.isExporting = true;
    this.onChange();
    report({ state: 'exporting', percent: 0 });
    try {
      const outputPath = Project.at(snapshot.folder).renderPath;
      await this.worker.render(snapshot, outputPath, (percent) => report({ state: 'exporting', percent }));
      if (snapshot.folder === this.folder) this.exportPath = outputPath;
      report({ state: 'done', fileName: basename(outputPath) });
    } catch (error) {
      report({ state: 'failed', message: errorMessage(error) });
    } finally {
      this.isExporting = false;
      this.onChange();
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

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
  Channel, type ExportStatus, type PreviewMenuState, type ProjectUpdate, type RecentProject, type Screenshot,
  type ViewerPosition, type ViewerRequest,
} from '../bridge/bridge';
import { agentApps } from '../bridge/agentApps';
import { NARRATOR_VOICE, fishLinks } from '../bridge/fishVoice';
import { guideLinks } from '../bridge/guides';
import { SUPPORT_LINK, WEBSITE_URL } from '../bridge/support';
import { converterSites, popularSongs } from '../bridge/popularSongs';
import Project from '../../../shared/Project';
import type { AppPage } from '../../../shared/protocol';
import errorMessage from '../../../shared/errorMessage';
import starterFiles from '../../../shared/starter/starterFiles';
import attempt from './attempt';
import AgentWork from './AgentWork';
import type AppUpdater from './AppUpdater';
import FishTool from './FishTool';
import MusicLibrary, { AUDIO_TYPES } from './MusicLibrary';
import type ProjectAssets from './ProjectAssets';
import type RecentProjects from './RecentProjects';
import type RenderWorker from './RenderWorker';
import { EXPORTS, exportThumbnail, exportedVideos } from './exportedVideos';
import freePath from './freePath';
import loadLibrary from './loadLibrary';
import loadSnapshot from './loadSnapshot';
import loadThumbnail from './loadThumbnail';
import openWindow from './openWindow';
import saveScreenshot from './saveScreenshot';
import { MUSIC, createSharedAssets, sharedAssetsFolder } from './sharedAssets';
import showPreviewMenu from './showPreviewMenu';

const RELOAD_DELAY_MS = 150;
const SETTLE_TIMEOUT_MS = 10_000;
const SETTLE_POLL_MS = 30;
const BUSY_POLL_MS = 500;
const LINKS = [
  ...agentApps.flatMap(({ url, tip }) => [url, ...(tip?.link ? [tip.link.url] : [])]),
  ...popularSongs.map(({ url }) => url),
  ...converterSites.map(({ url }) => url),
  ...Object.values(fishLinks),
  ...Object.values(guideLinks),
  NARRATOR_VOICE.url,
  SUPPORT_LINK,
  WEBSITE_URL,
];
/** What the video is made from. The agent also keeps notes, and changing those isn't working on the video. */
const VIDEO_PATHS = ['shots', 'assets', 'voice', 'episode.json'];
const IGNORED_PATHS = ['.git', 'node_modules', join('.tsmaker', 'looks'), join('.tsmaker', 'voice')];

function isInside(path: string, folder: string): boolean {
  return path === folder || path.startsWith(folder + sep);
}

function isIgnored(path: string): boolean {
  return IGNORED_PATHS.some((ignored) => isInside(path, ignored));
}

export default class Viewer {
  position: ViewerPosition | null = null;

  folder: string | null = null;

  onChange: () => void = () => {};

  private window: BrowserWindow | null = null;

  private isStarted = false;

  readonly agentWork = new AgentWork(() => this.sendAgentStatus());

  private readonly music = new MusicLibrary();

  private readonly fish = new FishTool();

  private watchers: FSWatcher[] = [];

  private reloadTimer: ReturnType<typeof setTimeout> | undefined;

  private lastUpdate: ProjectUpdate | null = null;

  private loadCount = 0;

  private pendingRequest: ViewerRequest | null = null;

  private exportPath: string | null = null;

  private isExporting = false;

  constructor(
    private readonly assets: ProjectAssets,
    private readonly worker: RenderWorker,
    private readonly recentProjects: RecentProjects,
    private readonly updater: AppUpdater,
  ) {
    this.updater.onReady = () => this.sendUpdateReady();
    this.listen(Channel.ViewerStart, () => {
      this.isStarted = true;
      if (this.lastUpdate) this.send(Channel.Project, this.lastUpdate);
      this.sendRecentProjects();
      this.sendSongs();
      this.sendExports();
      this.sendAgentStatus();
      this.sendUpdateReady();
      const shotId = this.position?.shotId;
      if (shotId) this.pendingRequest ??= { type: 'go', shotId };
      this.sendPendingRequest();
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
    this.listen(Channel.WatchExport, (fileName: string) => void attempt(() => this.watchExport(fileName)));
    this.listen(Channel.ShowExport, (fileName: string) => shell.showItemInFolder(this.exportedPath(fileName)));
    this.answer(Channel.LoadExportThumbnail, (fileName: string) => exportThumbnail(this.exportedPath(fileName)));
    this.listen(Channel.ShowAssets, () => void attempt(() => this.showAssets()));
    this.answer(Channel.ShowPreviewMenu, (state: PreviewMenuState) => showPreviewMenu(this.window!, state));
    this.listen(Channel.SaveScreenshot, (screenshot: Screenshot) => void attempt(() => this.saveScreenshot(screenshot)));
    this.listen(Channel.AddSongs, (paths: string[]) => void attempt(() => this.addSongs(paths)));
    this.listen(Channel.ChooseSongs, () => void attempt(() => this.chooseSongs()));
    this.listen(Channel.DeleteSong, (fileName: string) => void attempt(() => this.deleteSong(fileName)));
    this.answer(Channel.LoadThumbnail, (songURL: string) => loadThumbnail(songURL));
    this.listen(Channel.ShowMusicFolder, () => void attempt(() => this.showSharedAssets(this.music.folder)));
    this.answer(Channel.CheckFish, () => this.fish.check());
    this.answer(Channel.InstallFish, () => this.fish.install());
    this.answer(Channel.SignInToFish, () => this.fish.signIn());
    this.listen(Channel.RestartToUpdate, () => this.restartToUpdate());
    this.listen(Channel.OpenLink, (url: string) => {
      if (LINKS.includes(url)) void attempt(() => shell.openExternal(url));
    });
  }

  get isOpen(): boolean {
    return this.window !== null;
  }

  private get isBusy(): boolean {
    return this.isExporting || this.worker.isBusy;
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
      // On a Mac, the window's buttons sit inside our own header. Windows keeps its normal title bar.
      ...(process.platform === 'darwin' && { titleBarStyle: 'hiddenInset', trafficLightPosition: { x: 16, y: 18 } }),
    });
    this.window = window;
    window.once('ready-to-show', () => window.show());
    window.on('closed', () => {
      this.fish.stop();
      this.window = null;
      this.isStarted = false;
      this.position = null;
      if (process.platform !== 'darwin') this.quitWhenDone();
    });
  }

  /** Finishes any export first, even one an agent started. Stays open if the window comes back. */
  private quitWhenDone(): void {
    if (this.window) return;
    if (this.isBusy) setTimeout(() => this.quitWhenDone(), BUSY_POLL_MS);
    else app.quit();
  }

  /** Finishes any export first, too. */
  private restartToUpdate(): void {
    if (this.isBusy) setTimeout(() => this.restartToUpdate(), BUSY_POLL_MS);
    else this.updater.restart();
  }

  async open(folder: string): Promise<void> {
    if (folder !== this.folder) {
      this.reset();
      this.folder = folder;
      createSharedAssets();
      this.watchers = [
        this.watch(folder, (path) => {
          if (path && VIDEO_PATHS.some((part) => isInside(path, part))) this.agentWork.fileChanged();
          if (!path || !isInside(path, EXPORTS)) this.reloadSoon();
          else if (!path.endsWith('.partial')) this.sendExports();
        }),
        this.watch(sharedAssetsFolder(), (path) => {
          if (path && isInside(path, MUSIC)) this.sendSongs();
          this.reloadSoon();
        }),
      ];
      this.recentProjects.add(folder);
      this.sendExports();
      await this.reload();
    }
    // An agent may have asked for this while the user is typing somewhere else, so leave their keyboard alone.
    if (this.window && !this.window.isMinimized()) this.window.showInactive();
    else this.show();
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

  async showAssets(): Promise<void> {
    if (!this.folder) return;
    // A new project has no assets folder until its agent makes something.
    const assets = join(this.folder, 'assets');
    const problem = await shell.openPath(existsSync(assets) ? assets : this.folder);
    if (problem) throw new Error(problem);
  }

  async showSharedAssets(folder = sharedAssetsFolder()): Promise<void> {
    createSharedAssets();
    const problem = await shell.openPath(folder);
    if (problem) throw new Error(problem);
  }

  showExport(): void {
    if (this.exportPath) shell.showItemInFolder(this.exportPath);
  }

  async go(shotId: string): Promise<void> {
    this.request({ type: 'go', shotId });
    await this.settle(() => this.position?.shotId === shotId);
    this.agentWork.videoShown();
  }

  async play(): Promise<void> {
    this.request({ type: 'play' });
    await this.settle(() => this.pendingRequest === null);
    this.agentWork.videoShown();
  }

  async showPage(page: AppPage): Promise<void> {
    this.request({ type: 'show', page });
    await this.settle(() => this.pendingRequest === null);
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

  private watch(folder: string, onChange: (path: string | null) => void): FSWatcher {
    const watcher = watch(folder, { recursive: true }, (_event, path) => {
      if (!path || !isIgnored(path)) onChange(path);
    });
    watcher.on('error', () => watcher.close());
    return watcher;
  }

  private reloadSoon(): void {
    clearTimeout(this.reloadTimer);
    this.reloadTimer = setTimeout(() => void this.reload(), RELOAD_DELAY_MS);
  }

  private reset(): void {
    this.watchers.forEach((watcher) => watcher.close());
    this.watchers = [];
    clearTimeout(this.reloadTimer);
    this.loadCount += 1;
    this.folder = null;
    this.position = null;
    this.lastUpdate = null;
    this.pendingRequest = null;
    this.exportPath = null;
    this.agentWork.reset();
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
    this.sendPendingRequest();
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

  private sendSongs(): void {
    this.send(Channel.Songs, this.music.songs(this.assets));
  }

  private sendExports(): void {
    if (this.folder) this.send(Channel.Exports, exportedVideos(this.folder));
  }

  private sendAgentStatus(): void {
    this.send(Channel.AgentStatus, this.agentWork.status);
  }

  private sendUpdateReady(): void {
    if (this.updater.isReady) this.send(Channel.UpdateReady, null);
  }

  /** Only for files in the exports folder, wherever the name points. */
  private exportedPath(fileName: string): string {
    return join(this.folder!, EXPORTS, basename(fileName));
  }

  private async watchExport(fileName: string): Promise<void> {
    const problem = await shell.openPath(this.exportedPath(fileName));
    if (problem) throw new Error(problem);
  }

  private addSongs(paths: string[]): void {
    try {
      this.music.add(paths);
    } finally {
      this.sendSongs();
    }
  }

  private async chooseSongs(): Promise<void> {
    const { filePaths } = await dialog.showOpenDialog(this.window!, {
      title: 'Add music',
      buttonLabel: 'Add',
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Music', extensions: AUDIO_TYPES.map((type) => type.slice(1)) }],
    });
    if (filePaths.length > 0) this.addSongs(filePaths);
  }

  private async deleteSong(fileName: string): Promise<void> {
    const { response } = await dialog.showMessageBox(this.window!, {
      type: 'warning',
      message: `Delete “${fileName}”?`,
      detail: `No project will be able to use it. You can get it back from the ${process.platform === 'win32' ? 'Recycle Bin' : 'Trash'}.`,
      buttons: ['Delete', 'Cancel'],
      defaultId: 1,
      cancelId: 1,
    });
    if (response !== 0) return;
    await this.music.delete(fileName);
    this.sendSongs();
  }

  private async saveScreenshot(screenshot: Screenshot): Promise<void> {
    if (this.folder) shell.showItemInFolder(await saveScreenshot(Project.at(this.folder), screenshot));
  }

  private request(request: ViewerRequest): void {
    this.pendingRequest = request;
    this.sendPendingRequest();
  }

  private sendPendingRequest(): void {
    const { pendingRequest: request, lastUpdate } = this;
    if (!this.isStarted || !request || !lastUpdate) return;
    if (request.type !== 'show' && !lastUpdate.snapshot) return;
    this.send(Channel.Request, request);
    this.pendingRequest = null;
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
      const { renderPath } = Project.at(snapshot.folder);
      const { path } = await this.worker.render(snapshot, freePath(renderPath), (percent) => report({ state: 'exporting', percent }));
      if (snapshot.folder === this.folder) this.exportPath = path;
      this.sendExports();
      report({ state: 'done', fileName: basename(path) });
      shell.showItemInFolder(path);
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

  private answer<T>(channel: Channel, answer: (value: T) => unknown): void {
    ipcMain.handle(channel, ({ sender }, value: T) => (
      sender === this.window?.webContents ? answer(value) : null
    ));
  }

  private listen<T>(channel: Channel, listener: (value: T) => void): void {
    ipcMain.on(channel, ({ sender }: IpcMainEvent, value: T) => {
      if (sender === this.window?.webContents) listener(value);
    });
  }
}

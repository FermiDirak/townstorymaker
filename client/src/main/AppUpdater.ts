import { app, autoUpdater as macUpdater } from 'electron';
import electronUpdater from 'electron-updater';

const CHECK_MS = 4 * 60 * 60 * 1000;

/** Downloads new versions in the background. They're installed when the app quits, or sooner if the user restarts it. */
export default class AppUpdater {
  isReady = false;

  onReady: () => void = () => {};

  private timer: ReturnType<typeof setInterval> | undefined;

  start(): void {
    if (!app.isPackaged) return;
    const { autoUpdater } = electronUpdater;
    autoUpdater.on('error', (error) => console.error("Can't update the app.", error));
    // On a Mac, the system still has to check the download before it can be installed.
    if (process.platform === 'darwin') macUpdater.on('update-downloaded', () => this.ready());
    else autoUpdater.on('update-downloaded', () => this.ready());
    this.timer = setInterval(() => void this.check(), CHECK_MS);
    void this.check();
  }

  restart(): void {
    if (this.isReady) electronUpdater.autoUpdater.quitAndInstall();
  }

  private async check(): Promise<void> {
    // Being offline is normal. The error event has already logged anything else.
    const result = await electronUpdater.autoUpdater.checkForUpdates().catch(() => null);
    await result?.downloadPromise?.catch(() => {});
  }

  private ready(): void {
    clearInterval(this.timer);
    this.isReady = true;
    this.onReady();
  }
}

import {
  ipcMain, type BrowserWindow, type IpcMainEvent, type IpcMainInvokeEvent,
} from 'electron';
import { mkdirSync } from 'node:fs';
import { open, rm, type FileHandle } from 'node:fs/promises';
import { dirname } from 'node:path';
import {
  Channel, type ProjectSnapshot, type WorkerJob, type WorkerReply, type WorkerResult, type WorkerTask,
} from '../bridge/bridge';
import moveIntoPlace from './moveIntoPlace';
import openWindow from './openWindow';

type ResultOf<T extends WorkerTask['type']> = Extract<WorkerResult, { type: T }>;

interface RunningJob {
  jobId: number;
  resolve(result: WorkerResult): void;
  reject(error: Error): void;
  onProgress?(percent: number): void;
  file?: FileHandle;
}

export default class RenderWorker {
  private window: BrowserWindow | null = null;

  private ready: Promise<BrowserWindow> | null = null;

  private queue: Promise<unknown> = Promise.resolve();

  private running: RunningJob | null = null;

  private lastJobId = 0;

  constructor() {
    ipcMain.on(Channel.JobProgress, (event, percent: number) => {
      if (this.isOurs(event)) this.running?.onProgress?.(percent);
    });
    ipcMain.handle(Channel.JobWrite, async (event, data: Uint8Array, position: number) => {
      if (this.isOurs(event)) await this.running?.file?.write(data, 0, data.length, position);
    });
    ipcMain.on(Channel.JobReply, (event, jobId: number, reply: WorkerReply) => {
      if (!this.isOurs(event) || this.running?.jobId !== jobId) return;
      if ('error' in reply) this.running.reject(new Error(reply.error));
      else this.running.resolve(reply.result);
    });
  }

  get isBusy(): boolean {
    return this.running !== null;
  }

  run<T extends WorkerTask['type']>(
    snapshot: ProjectSnapshot,
    task: Extract<WorkerTask, { type: T }>,
  ): Promise<ResultOf<T>> {
    return this.enqueue(() => this.start(snapshot, task)) as Promise<ResultOf<T>>;
  }

  /** Saves the video, and returns where. That's beside `outputPath` if something else is using that file. */
  render(
    snapshot: ProjectSnapshot, outputPath: string, onProgress: (percent: number) => void,
  ): Promise<ResultOf<'render'> & { path: string }> {
    return this.enqueue(async () => {
      const partialPath = `${outputPath}.partial`;
      mkdirSync(dirname(outputPath), { recursive: true });
      const file = await open(partialPath, 'w');
      try {
        const result = await this.start(snapshot, { type: 'render' }, { file, onProgress }) as ResultOf<'render'>;
        await file.close();
        return { ...result, path: await moveIntoPlace(partialPath, outputPath) };
      } catch (error) {
        await file.close();
        await rm(partialPath, { force: true });
        throw error;
      }
    });
  }

  private isOurs({ sender }: IpcMainEvent | IpcMainInvokeEvent): boolean {
    return sender === this.window?.webContents;
  }

  private enqueue<T>(job: () => Promise<T>): Promise<T> {
    const result = this.queue.then(job);
    this.queue = result.catch(() => {});
    return result;
  }

  private async start(
    snapshot: ProjectSnapshot,
    task: WorkerTask,
    extras: Pick<RunningJob, 'file' | 'onProgress'> = {},
  ): Promise<WorkerResult> {
    const window = await this.readyWindow();
    this.lastJobId += 1;
    const job: WorkerJob = { jobId: this.lastJobId, snapshot, task };
    try {
      return await new Promise<WorkerResult>((resolve, reject) => {
        this.running = {
          jobId: job.jobId, resolve, reject, ...extras,
        };
        window.webContents.send(Channel.Job, job);
      });
    } finally {
      this.running = null;
    }
  }

  private readyWindow(): Promise<BrowserWindow> {
    this.ready ??= new Promise((resolve) => {
      const window = openWindow('worker', {
        isThrottledInBackground: false,
        onDevReload: () => this.restart('The engine code changed. Try again.'),
      });
      this.window = window;
      const onStart = ({ sender }: IpcMainEvent) => {
        if (sender !== window.webContents) return;
        ipcMain.off(Channel.WorkerStart, onStart);
        resolve(window);
      };
      ipcMain.on(Channel.WorkerStart, onStart);
      window.webContents.on('render-process-gone', () => this.restart('The renderer crashed. Try again.'));
    });
    return this.ready;
  }

  private restart(reason: string): void {
    this.running?.reject(new Error(reason));
    this.window?.destroy();
    this.window = null;
    this.ready = null;
  }
}

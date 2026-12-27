import type { AppPage } from '../../../shared/protocol';
import type { Voice } from '../../../shared/Voice';
import type { FishStatus } from './fishVoice';

export interface CompiledCode {
  code: string | null;
  sourceMap: string | null;
  error: string | null;
}

/** A song in Your music. */
export interface Song {
  fileName: string;
  url: string;
}

export interface ProjectSnapshot {
  folder: string;
  assetURL: string;
  episodeText: string;
  scriptText: string;
  voice: Voice;
  songs: Song[];
  shots: Record<string, CompiledCode>;
}

export interface AssetFile {
  path: string;
  isExample: boolean;
  modifiedAt: number;
  compiled: CompiledCode | null;
}

export interface AssetLibrary {
  assetURL: string;
  files: AssetFile[];
}

export interface ProjectUpdate {
  folder: string;
  library: AssetLibrary;
  snapshot: ProjectSnapshot | null;
  error: string | null;
}

export interface RecentProject {
  folder: string;
  name: string;
  location: string;
}

export interface ViewerPosition {
  folder: string;
  shotId: string | null;
  shotNumber: number;
  seconds: number;
  word: string | null;
}

export interface PreviewMenuState {
  isScreenshotReady: boolean;
  isShowingTikTok: boolean;
}

/** Something picked from the video's right-click menu. */
export enum PreviewAction {
  SaveScreenshot = 'saveScreenshot',
  ToggleTikTok = 'toggleTikTok',
}

export interface Screenshot {
  png: Uint8Array;
  shotNumber: number;
}

/** Something an agent asked the window to do. */
export type ViewerRequest =
  | { type: 'go'; shotId: string }
  | { type: 'play' }
  | { type: 'show'; page: AppPage };

/** What the agent is doing once every shot is built. */
export enum AgentStatus {
  Idle = 'idle',
  /** It hasn't shown the user the video yet. */
  Polishing = 'polishing',
  Changing = 'changing',
}

export type ExportStatus =
  | { state: 'idle' }
  | { state: 'exporting'; percent: number }
  | { state: 'done'; fileName: string }
  | { state: 'failed'; message: string };

export interface ExportedVideo {
  fileName: string;
  exportedAt: number;
  bytes: number;
}

export type WorkerTask =
  | { type: 'look'; shotId: string | null; at: string | null; isStrip: boolean }
  | { type: 'align'; files: (string | null)[] }
  | { type: 'check' }
  | { type: 'render' };

export type WorkerResult =
  | { type: 'look'; png: Uint8Array; warnings: string[] }
  | { type: 'align'; voice: Voice }
  | { type: 'check'; lines: string[]; isSuccess: boolean }
  | { type: 'render'; seconds: number; isVoiced: boolean };

export interface WorkerJob {
  jobId: number;
  snapshot: ProjectSnapshot;
  task: WorkerTask;
}

export type WorkerReply = { result: WorkerResult } | { error: string };

export interface StudioBridge {
  viewer: {
    start(): void;
    onProject(listener: (update: ProjectUpdate | null) => void): void;
    onRequest(listener: (request: ViewerRequest) => void): void;
    onExportStatus(listener: (status: ExportStatus) => void): void;
    onAgentStatus(listener: (status: AgentStatus) => void): void;
    reportPosition(position: ViewerPosition): void;
    onRecentProjects(listener: (projects: RecentProject[]) => void): void;
    createProject(): void;
    chooseProject(): void;
    openRecentProject(folder: string): void;
    exportVideo(): void;
    onExports(listener: (videos: ExportedVideo[]) => void): void;
    watchExport(fileName: string): void;
    showExport(fileName: string): void;
    loadExportThumbnail(fileName: string): Promise<string | null>;
    showAssets(): void;
    showPreviewMenu(state: PreviewMenuState): Promise<PreviewAction | null>;
    saveScreenshot(screenshot: Screenshot): void;
    openLink(url: string): void;
    onUpdateReady(listener: () => void): void;
    restartToUpdate(): void;
  };
  music: {
    onSongs(listener: (songs: Song[]) => void): void;
    add(files: File[]): void;
    choose(): void;
    delete(fileName: string): void;
    showFolder(): void;
    openLink(url: string): void;
    loadThumbnail(songURL: string): Promise<string | null>;
  };
  voice: {
    checkFish(): Promise<FishStatus>;
    installFish(): Promise<FishStatus>;
    signInToFish(): Promise<FishStatus>;
    openLink(url: string): void;
  };
  worker: {
    start(): void;
    onJob(listener: (job: WorkerJob) => void): void;
    reportProgress(percent: number): void;
    write(data: Uint8Array, position: number): Promise<void>;
    reply(jobId: number, reply: WorkerReply): void;
  };
}

export enum Channel {
  ViewerStart = 'viewer:start',
  Project = 'viewer:project',
  Request = 'viewer:request',
  ExportStatus = 'viewer:exportStatus',
  AgentStatus = 'viewer:agentStatus',
  Position = 'viewer:position',
  RecentProjects = 'viewer:recentProjects',
  CreateProject = 'viewer:createProject',
  ChooseProject = 'viewer:chooseProject',
  OpenRecentProject = 'viewer:openRecentProject',
  ExportVideo = 'viewer:exportVideo',
  Exports = 'viewer:exports',
  WatchExport = 'viewer:watchExport',
  ShowExport = 'viewer:showExport',
  LoadExportThumbnail = 'viewer:loadExportThumbnail',
  ShowAssets = 'viewer:showAssets',
  ShowPreviewMenu = 'viewer:showPreviewMenu',
  SaveScreenshot = 'viewer:saveScreenshot',
  UpdateReady = 'viewer:updateReady',
  RestartToUpdate = 'viewer:restartToUpdate',
  Songs = 'music:songs',
  AddSongs = 'music:add',
  ChooseSongs = 'music:choose',
  DeleteSong = 'music:delete',
  ShowMusicFolder = 'music:showFolder',
  OpenLink = 'viewer:openLink',
  LoadThumbnail = 'music:loadThumbnail',
  CheckFish = 'voice:checkFish',
  InstallFish = 'voice:installFish',
  SignInToFish = 'voice:signInToFish',
  WorkerStart = 'worker:start',
  Job = 'worker:job',
  JobProgress = 'worker:progress',
  JobWrite = 'worker:write',
  JobReply = 'worker:reply',
}

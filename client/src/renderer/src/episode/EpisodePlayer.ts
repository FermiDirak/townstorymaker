import { spokenForm } from '../../../../../shared/Script';
import errorMessage from '../../../../../shared/errorMessage';
import type { ProjectUpdate, Screenshot } from '../../../bridge/bridge';
import FrameRenderer from '../../../engine/FrameRenderer';
import studioBridge from '../studioBridge';
import EpisodeAudio, { type TimedSound } from './EpisodeAudio';
import EpisodeStage from './EpisodeStage';

export enum ShotStatus {
  Loading = 'loading',
  Ready = 'ready',
  Waiting = 'waiting',
  Broken = 'broken',
}

export interface ShotPreview {
  status: ShotStatus;
  thumbnailURL: string | null;
  error: string | null;
  sounds: TimedSound[];
}

export interface PlayerState {
  folder: string | null;
  stage: EpisodeStage | null;
  error: string | null;
  previews: Record<string, ShotPreview>;
  shotIndex: number;
  wordIndex: number;
  seconds: number;
  isPlaying: boolean;
}

const SCREENSHOT_WIDTH = 1080;
const SCREENSHOT_HEIGHT = 1920;
const THUMBNAIL_WIDTH = 156;
const THUMBNAIL_HEIGHT = 278;
const MAX_CACHED_PREVIEWS = 300;
/** Below about 18 frames a second, playback uses a smaller picture, down to half the size. */
const SLOW_FRAME_MS = 55;
const MIN_PLAYING_SCALE = 0.5;
const LOADING: ShotPreview = {
  status: ShotStatus.Loading, thumbnailURL: null, error: null, sounds: [],
};
const NO_PROJECT: PlayerState = {
  folder: null,
  stage: null,
  error: null,
  previews: {},
  shotIndex: 0,
  wordIndex: -1,
  seconds: 0,
  isPlaying: false,
};
const WAITING: ShotPreview = { ...LOADING, status: ShotStatus.Waiting };

export default class EpisodePlayer {
  readonly screen = new FrameRenderer(540, 960);

  private readonly thumbnails = new FrameRenderer(THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT);

  private readonly previewCache = new Map<string, ShotPreview>();

  private readonly listeners = new Set<() => void>();

  private readonly audioContext = new AudioContext();

  private audio: AudioBuffer | null = null;

  private source: AudioBufferSourceNode | null = null;

  private time = 0;

  private size = { width: 540, height: 960 };

  /** Smaller on slow computers, only while the video plays. */
  private playingScale = 1;

  private playStart = { audioTime: 0, episodeTime: 0 };

  private playCount = 0;

  private previewsReady: Promise<void> = Promise.resolve();

  private state = NO_PROJECT;

  getState = (): PlayerState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  async load({ folder, snapshot, error }: ProjectUpdate): Promise<void> {
    const wasShowing = folder === this.state.folder ? this.currentShotId : null;
    const wasPlaying = this.state.isPlaying && folder === this.state.folder;
    const offset = this.time - (this.currentShot?.start ?? 0);
    this.pause();
    let stage: EpisodeStage | null = null;
    let problem = error;
    if (snapshot) {
      try {
        stage = new EpisodeStage(snapshot);
      } catch (failure) {
        problem = errorMessage(failure);
      }
    }
    this.state.stage?.dispose();
    this.audio = null;
    const previews = Object.fromEntries((stage?.episode.shots ?? []).map(({ id }) => (
      [id, this.quickPreview(stage!, id)]
    )));
    this.update({
      folder, stage, error: problem, previews,
    });
    const shot = stage?.timeline.shots.find(({ shotId }) => shotId === wasShowing);
    this.seek(shot ? Math.min(shot.start + Math.max(0, offset), shot.end - 0.01) : 0);
    this.reportPosition();
    if (!stage) return;
    this.previewsReady = this.preparePreviews(stage);
    await this.previewsReady;
    if (this.state.stage === stage && wasPlaying) await this.play();
  }

  close(): void {
    this.pause();
    this.state.stage?.dispose();
    this.audio = null;
    this.time = 0;
    this.update(NO_PROJECT);
  }

  go(shotId: string): void {
    const shot = this.state.stage?.timeline.shots.find((candidate) => candidate.shotId === shotId);
    if (shot) this.seek(shot.start);
  }

  playFromStart(): void {
    this.pause();
    this.seek(0);
    void this.play();
  }

  goToWord(shotIndex: number, wordIndex: number): void {
    const shot = this.state.stage?.timeline.shots[shotIndex];
    if (shot) this.seek(shot.words[wordIndex]?.start ?? shot.start);
  }

  step(direction: 1 | -1): void {
    const shots = this.state.stage?.timeline.shots ?? [];
    const shot = shots[this.state.shotIndex + direction];
    if (shot) this.seek(shot.start);
  }

  seek(time: number): void {
    const wasPlaying = this.state.isPlaying;
    this.stopSound();
    this.setTime(time);
    void this.draw();
    if (wasPlaying) void this.play();
  }

  toggle(): void {
    if (this.state.isPlaying) this.pause();
    else void this.play();
  }

  pause(): void {
    this.playCount += 1;
    this.stopSound();
    const wasPlaying = this.state.isPlaying;
    this.update({ isPlaying: false });
    if (wasPlaying && this.playingScale < 1) {
      this.resize();
      void this.draw();
    }
  }

  async play(): Promise<void> {
    const { stage } = this.state;
    if (!stage || stage.timeline.duration === 0) return;
    this.playCount += 1;
    const play = this.playCount;
    if (this.time >= stage.timeline.duration - 0.05) this.setTime(0);
    this.update({ isPlaying: true });
    await this.audioContext.resume();
    this.audio ??= await this.mixAudio(stage);
    if (play !== this.playCount) return;
    this.stopSound();
    if (this.audio) {
      this.source = this.audioContext.createBufferSource();
      this.source.buffer = this.audio;
      this.source.connect(this.audioContext.destination);
      this.source.start(0, this.time);
    }
    this.playStart = { audioTime: this.audioContext.currentTime, episodeTime: this.time };
    this.resize();
    let lastFrame: number | null = null;
    let averageMs = 0;
    const tick = (now: number) => {
      if (play !== this.playCount) return;
      averageMs = lastFrame === null ? 0 : averageMs * 0.9 + (now - lastFrame) * 0.1;
      lastFrame = now;
      if (averageMs > SLOW_FRAME_MS && this.playingScale > MIN_PLAYING_SCALE) {
        this.playingScale = Math.max(MIN_PLAYING_SCALE, this.playingScale - 0.25);
        averageMs = 0;
        this.resize();
      }
      const elapsed = this.audioContext.currentTime - this.playStart.audioTime;
      const time = this.playStart.episodeTime + elapsed;
      if (time >= stage.timeline.duration) {
        this.setTime(stage.timeline.duration - 0.001);
        this.pause();
        return;
      }
      this.setTime(time);
      void this.draw();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  resizeScreen(width: number, height: number): void {
    this.size = { width, height };
    this.resize();
    void this.draw();
  }

  get currentTime(): number {
    return this.time;
  }

  /** One frame of the video, as big as the exported one. */
  async takeScreenshot(time: number): Promise<Screenshot> {
    const { timeline } = this.state.stage!;
    const shotIndex = timeline.shotIndexAt(time);
    const shot = timeline.shots[shotIndex];
    const scene = await this.state.stage!.scene(shot.shotId);
    const renderer = new FrameRenderer(SCREENSHOT_WIDTH, SCREENSHOT_HEIGHT);
    try {
      renderer.draw(scene, time - shot.start);
      const png = await new Promise<Blob>((resolve) => {
        renderer.canvas.toBlob((blob) => resolve(blob!), 'image/png');
      });
      return { png: new Uint8Array(await png.arrayBuffer()), shotNumber: shotIndex + 1 };
    } finally {
      renderer.dispose();
    }
  }

  private resize(): void {
    const scale = this.state.isPlaying ? this.playingScale : 1;
    this.screen.resize(Math.max(1, Math.round(this.size.width * scale)), Math.max(1, Math.round(this.size.height * scale)));
  }

  private get currentShot() {
    return this.state.stage?.timeline.shots[this.state.shotIndex];
  }

  private get currentShotId(): string | null {
    return this.currentShot?.shotId ?? null;
  }

  private setTime(time: number): void {
    this.time = Math.max(0, time);
    const { stage } = this.state;
    if (!stage || stage.timeline.shots.length === 0) {
      this.update({ shotIndex: 0, wordIndex: -1, seconds: 0 });
      this.screen.clear();
      return;
    }
    const shotIndex = stage.timeline.shotIndexAt(this.time);
    const shot = stage.timeline.shots[shotIndex];
    const wordIndex = shot.words.findLastIndex(({ start }) => start <= this.time + 0.001);
    const seconds = Math.round(this.time * 10) / 10;
    const {
      shotIndex: lastShot, wordIndex: lastWord, seconds: lastSeconds,
    } = this.state;
    if (shotIndex === lastShot && wordIndex === lastWord && seconds === lastSeconds) return;
    this.update({ shotIndex, wordIndex, seconds });
    this.reportPosition();
  }

  private reportPosition(): void {
    const {
      folder, shotIndex, wordIndex, seconds,
    } = this.state;
    const word = this.currentShot?.words[wordIndex]?.text;
    studioBridge.viewer.reportPosition({
      folder: folder!,
      shotId: this.currentShotId,
      shotNumber: shotIndex + 1,
      seconds,
      word: word === undefined ? null : spokenForm(word),
    });
  }

  private async draw(): Promise<void> {
    const { stage, shotIndex, isPlaying } = this.state;
    const shot = this.currentShot;
    if (!stage || !shot) return;
    const nextShot = stage.timeline.shots[shotIndex + 1];
    if (isPlaying && nextShot) stage.scene(nextShot.shotId).catch(() => {});
    try {
      const scene = await stage.scene(shot.shotId);
      if (stage !== this.state.stage || shot !== this.currentShot) return;
      this.screen.draw(scene, this.time - shot.start);
    } catch {
      if (shot === this.currentShot) this.screen.clear();
    }
  }

  private quickPreview(stage: EpisodeStage, shotId: string): ShotPreview {
    if (stage.isMissing(shotId)) return WAITING;
    return this.previewCache.get(stage.shotKey(shotId)) ?? LOADING;
  }

  private async preparePreviews(stage: EpisodeStage): Promise<void> {
    for (const { shotId } of stage.timeline.shots) {
      if (this.state.stage !== stage) return;
      if (this.state.previews[shotId] === LOADING) {
        const preview = await this.makePreview(stage, shotId);
        if (this.state.stage !== stage) return;
        this.previewCache.set(stage.shotKey(shotId), preview);
        if (this.previewCache.size > MAX_CACHED_PREVIEWS) {
          this.previewCache.delete(this.previewCache.keys().next().value!);
        }
        this.update({ previews: { ...this.state.previews, [shotId]: preview } });
        await new Promise((resolve) => { setTimeout(resolve); });
      }
    }
  }

  private async makePreview(stage: EpisodeStage, shotId: string): Promise<ShotPreview> {
    try {
      const scene = await stage.scene(shotId);
      this.thumbnails.draw(scene, scene.duration / 2);
      return {
        status: ShotStatus.Ready,
        thumbnailURL: this.thumbnails.canvas.toDataURL('image/jpeg', 0.85),
        error: null,
        sounds: scene.soundCues.map((cue) => ({ ...cue, shotId })),
      };
    } catch (error) {
      return { ...LOADING, status: ShotStatus.Broken, error: stage.describeError(shotId, error) };
    }
  }

  private async mixAudio(stage: EpisodeStage): Promise<AudioBuffer | null> {
    await this.previewsReady;
    try {
      return await new EpisodeAudio(stage).mix(
        Object.values(this.state.previews).flatMap(({ sounds }) => sounds),
      );
    } catch (error) {
      this.update({ error: errorMessage(error) });
      return null;
    }
  }

  private stopSound(): void {
    this.source?.stop();
    this.source = null;
  }

  private update(change: Partial<PlayerState>): void {
    this.state = { ...this.state, ...change };
    this.listeners.forEach((listener) => listener());
  }
}

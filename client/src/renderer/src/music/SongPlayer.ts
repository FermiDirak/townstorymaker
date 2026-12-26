export interface SongPlayerState {
  url: string | null;
  isPlaying: boolean;
  time: number;
  duration: number;
  hasFailed: boolean;
}

const STOPPED: SongPlayerState = {
  url: null, isPlaying: false, time: 0, duration: 0, hasFailed: false,
};

/** Plays one song at a time. */
export default class SongPlayer {
  private state = STOPPED;

  private readonly audio = new Audio();

  private blobURL: string | null = null;

  private readonly listeners = new Set<() => void>();

  constructor() {
    const { audio } = this;
    ['play', 'pause', 'ended', 'timeupdate', 'durationchange'].forEach((event) => {
      audio.addEventListener(event, () => this.update({
        isPlaying: !audio.paused && !audio.ended,
        time: audio.currentTime,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      }));
    });
  }

  getState = (): SongPlayerState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  toggle(url: string): void {
    if (url !== this.state.url || this.state.hasFailed) void this.start(url);
    else if (this.audio.paused) void this.audio.play().catch(() => {});
    else this.audio.pause();
  }

  seek(time: number): void {
    this.audio.currentTime = time;
  }

  stop = (): void => {
    this.audio.pause();
    this.audio.removeAttribute('src');
    if (this.blobURL) URL.revokeObjectURL(this.blobURL);
    this.blobURL = null;
    this.update(STOPPED);
  };

  private async start(url: string): Promise<void> {
    this.stop();
    this.update({ url });
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Can't open the song.");
      const song = await response.blob();
      if (this.state.url !== url || this.blobURL) return;
      this.blobURL = URL.createObjectURL(song);
      this.audio.src = this.blobURL;
      await this.audio.play();
    } catch (error) {
      const wasInterrupted = error instanceof DOMException && error.name === 'AbortError';
      if (this.state.url === url && !wasInterrupted) this.update({ hasFailed: true, isPlaying: false });
    }
  }

  private update(changes: Partial<SongPlayerState>): void {
    this.state = { ...this.state, ...changes };
    this.listeners.forEach((listener) => listener());
  }
}

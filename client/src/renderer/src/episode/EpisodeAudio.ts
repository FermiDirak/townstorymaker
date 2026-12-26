import type { SoundName } from '../../../../../shared/catalog';
import songSpans from '../../../../../shared/songSpans';
import voiceGain from '../../../../../shared/voiceGain';
import type { SoundCue } from '../../../engine/ShotScene';
import soundSamples from '../../../engine/soundSamples';
import type EpisodeStage from './EpisodeStage';

export const SAMPLE_RATE = 48_000;
const CHANNELS = 2;
const HEADROOM = 0.75;
const LIMITER_STEPS = 2049;
const LIMITER_KNEE = 0.7;
const LIMITER_SLOPE = 0.4;
const MUSIC_VOLUME = 0.22;
const MUSIC_FADE_SECONDS = 0.25;
const SONG_FADE_STEPS = 32;
const EDGE_FADE_SECONDS = 0.008;

export interface TimedSound extends SoundCue {
  shotId: string;
}

export default class EpisodeAudio {
  private readonly buffers = new Map<string, Promise<AudioBuffer>>();

  private readonly voiceGains = new WeakMap<AudioBuffer, number>();

  constructor(private readonly stage: EpisodeStage) {}

  load(path: string): Promise<AudioBuffer> {
    return this.loadURL(this.stage.assetURL(path), path);
  }

  async loadSong(name: string): Promise<AudioBuffer> {
    return this.loadURL(this.stage.songURL(name), name);
  }

  async mix(sounds: TimedSound[]): Promise<AudioBuffer> {
    const { timeline, episode } = this.stage;
    const length = Math.max(1, Math.ceil(timeline.duration * SAMPLE_RATE));
    const context = new OfflineAudioContext(CHANNELS, length, SAMPLE_RATE);
    const shotTimes = new Map(timeline.shots.map((shot) => [shot.shotId, shot]));
    const master = context.createDynamicsCompressor();
    master.threshold.value = -4;
    master.ratio.value = 12;
    const headroom = context.createGain();
    headroom.gain.value = HEADROOM;
    const limiter = context.createWaveShaper();
    limiter.curve = Float32Array.from({ length: LIMITER_STEPS }, (_, step) => {
      const level = (step / (LIMITER_STEPS - 1)) * 2 - 1;
      const loudness = Math.abs(level);
      const limited = LIMITER_KNEE + (loudness - LIMITER_KNEE) * LIMITER_SLOPE;
      return Math.sign(level) * Math.min(loudness, limited);
    });
    master.connect(headroom).connect(limiter).connect(context.destination);

    await Promise.all([
      ...timeline.voiceSegments.map(async ({
        file, start, offset, seconds,
      }) => {
        const buffer = await this.load(file);
        const gain = EpisodeAudio.fadedGain(context, this.voiceGain(buffer), start, start + seconds, EDGE_FADE_SECONDS);
        gain.connect(master);
        EpisodeAudio.source(context, buffer, gain).start(start, offset, seconds);
      }),
      ...episode.music.map(async ({
        file, from, to, volume = MUSIC_VOLUME,
      }) => {
        const { start } = shotTimes.get(from)!;
        const { end } = shotTimes.get(to)!;
        if (end <= start) throw new Error(`Music "${file}" ends before it starts.`);
        const gain = EpisodeAudio.fadedGain(context, volume, start, end, MUSIC_FADE_SECONDS);
        gain.connect(master);
        EpisodeAudio.loop(context, await this.load(file), gain, start, end);
      }),
      ...songSpans(episode.songs, timeline.shots).map(async ({
        song, volume = MUSIC_VOLUME, start, end, fadeIn, fadeOut,
      }) => {
        const gain = EpisodeAudio.songGain(context, volume, start, end, fadeIn, fadeOut);
        gain.connect(master);
        EpisodeAudio.loop(context, await this.loadSong(song), gain, start, end);
      }),
      ...sounds.map(async ({
        shotId, sound, at, volume,
      }) => {
        const buffer = /\.\w+$/.test(sound)
          ? await this.load(sound)
          : EpisodeAudio.builtInSound(context, sound as SoundName);
        const gain = context.createGain();
        gain.gain.value = volume;
        gain.connect(master);
        EpisodeAudio.source(context, buffer, gain).start(Math.max(0, shotTimes.get(shotId)!.start + at));
      }),
    ]);
    return context.startRendering();
  }

  private voiceGain(buffer: AudioBuffer): number {
    const gain = this.voiceGains.get(buffer) ?? voiceGain(buffer.getChannelData(0), buffer.sampleRate);
    this.voiceGains.set(buffer, gain);
    return gain;
  }

  private loadURL(url: string, name: string): Promise<AudioBuffer> {
    const loading = this.buffers.get(url) ?? EpisodeAudio.decode(url, name);
    this.buffers.set(url, loading);
    return loading;
  }

  private static async decode(url: string, name: string): Promise<AudioBuffer> {
    const response = await fetch(url).catch(() => null);
    if (!response?.ok) throw new Error(`Can't find the audio file "${name}".`);
    const context = new OfflineAudioContext(CHANNELS, 1, SAMPLE_RATE);
    try {
      return await context.decodeAudioData(await response.arrayBuffer());
    } catch {
      throw new Error(`Can't play "${name}". Use a WAV, MP3, M4A or OGG file.`);
    }
  }

  private static builtInSound(context: BaseAudioContext, name: SoundName): AudioBuffer {
    const samples = soundSamples(name, SAMPLE_RATE);
    const buffer = context.createBuffer(1, samples.length, SAMPLE_RATE);
    buffer.copyToChannel(samples, 0);
    return buffer;
  }

  private static source(
    context: BaseAudioContext, buffer: AudioBuffer, output: AudioNode,
  ): AudioBufferSourceNode {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(output);
    return source;
  }

  private static loop(
    context: BaseAudioContext, buffer: AudioBuffer, output: AudioNode, start: number, end: number,
  ): void {
    const source = EpisodeAudio.source(context, buffer, output);
    source.loop = true;
    source.start(start);
    source.stop(end);
  }

  /** Fades along a quarter circle, so two songs stay equally loud together all the way through a crossfade. */
  private static songGain(
    context: BaseAudioContext, volume: number, start: number, end: number, fadeIn: number, fadeOut: number,
  ): GainNode {
    const gain = context.createGain();
    const steps = Array.from({ length: SONG_FADE_STEPS + 1 }, (_, step) => step / SONG_FADE_STEPS);
    gain.gain.setValueAtTime(0, start);
    steps.forEach((progress) => {
      gain.gain.linearRampToValueAtTime(volume * Math.sin((progress * Math.PI) / 2), start + fadeIn * progress);
    });
    steps.forEach((progress) => {
      gain.gain.linearRampToValueAtTime(volume * Math.cos((progress * Math.PI) / 2), end - fadeOut * (1 - progress));
    });
    return gain;
  }

  private static fadedGain(
    context: BaseAudioContext, volume: number, start: number, end: number, fade: number,
  ): GainNode {
    const gain = context.createGain();
    const fadeSeconds = Math.min(fade, (end - start) / 2);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + fadeSeconds);
    gain.gain.setValueAtTime(volume, end - fadeSeconds);
    gain.gain.linearRampToValueAtTime(0, end);
    return gain;
  }
}

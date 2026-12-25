import type { SoundName } from '../../../../../shared/catalog';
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
const EDGE_FADE_SECONDS = 0.008;

export interface TimedSound extends SoundCue {
  shotId: string;
}

export default class EpisodeAudio {
  private readonly buffers = new Map<string, Promise<AudioBuffer>>();

  constructor(private readonly stage: EpisodeStage) {}

  load(path: string): Promise<AudioBuffer> {
    const loading = this.buffers.get(path) ?? this.decode(path);
    this.buffers.set(path, loading);
    return loading;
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
        const gain = EpisodeAudio.fadedGain(context, 1, start, start + seconds, EDGE_FADE_SECONDS);
        gain.connect(master);
        EpisodeAudio.source(context, buffer, gain).start(start, offset, seconds);
      }),
      ...episode.music.map(async ({
        file, from, to, volume = MUSIC_VOLUME,
      }) => {
        const buffer = await this.load(file);
        const { start } = shotTimes.get(from)!;
        const { end } = shotTimes.get(to)!;
        if (end <= start) throw new Error(`Music "${file}" ends before it starts.`);
        const gain = EpisodeAudio.fadedGain(context, volume, start, end, MUSIC_FADE_SECONDS);
        gain.connect(master);
        const source = EpisodeAudio.source(context, buffer, gain);
        source.loop = true;
        source.start(start);
        source.stop(end);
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

  private async decode(path: string): Promise<AudioBuffer> {
    const response = await fetch(this.stage.assetURL(path)).catch(() => null);
    if (!response?.ok) throw new Error(`Can't find the audio file "${path}".`);
    const context = new OfflineAudioContext(CHANNELS, 1, SAMPLE_RATE);
    try {
      return await context.decodeAudioData(await response.arrayBuffer());
    } catch {
      throw new Error(`Can't play "${path}". Use a WAV, MP3, M4A or OGG file.`);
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

  private static fadedGain(context: BaseAudioContext, volume: number, start: number, end: number, fade: number): GainNode {
    const gain = context.createGain();
    const fadeSeconds = Math.min(fade, (end - start) / 2);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + fadeSeconds);
    gain.gain.setValueAtTime(volume, end - fadeSeconds);
    gain.gain.linearRampToValueAtTime(0, end);
    return gain;
  }
}

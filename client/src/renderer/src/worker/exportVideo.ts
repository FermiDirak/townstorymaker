import { registerAacEncoder } from '@mediabunny/aac-encoder';
import {
  AudioBufferSource, CanvasSource, Mp4OutputFormat, Output, StreamTarget, type StreamTargetChunk,
} from 'mediabunny';
import FrameRenderer from '../../../engine/FrameRenderer';
import type { TimedSound } from '../episode/EpisodeAudio';
import EpisodeAudio from '../episode/EpisodeAudio';
import type EpisodeStage from '../episode/EpisodeStage';

const WIDTH = 1080;
const HEIGHT = 1920;
const FRAMES_PER_SECOND = 30;
const VIDEO_BITRATE = 12_000_000;
const AUDIO_BITRATE = 192_000;

// Some versions of Windows can't make this kind of sound, so the app brings its own encoder.
registerAacEncoder();

interface ExportCallbacks {
  onProgress(percent: number): void;
  write(data: Uint8Array, position: number): Promise<void>;
}

export default async function exportVideo(stage: EpisodeStage, sounds: TimedSound[], { onProgress, write }: ExportCallbacks): Promise<void> {
  const { timeline } = stage;
  const audio = await new EpisodeAudio(stage).mix(sounds);
  const renderer = new FrameRenderer(WIDTH, HEIGHT);
  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: false }),
    target: new StreamTarget(new WritableStream<StreamTargetChunk>({
      write: ({ data, position }) => write(data, position),
    }), { chunked: true }),
  });
  const video = new CanvasSource(renderer.canvas, {
    codec: 'avc', bitrate: VIDEO_BITRATE, keyFrameInterval: 2,
    // Every computer's graphics driver has its own bugs. The encoder that comes with the app is the same everywhere.
    hardwareAcceleration: 'prefer-software',
  });
  const sound = new AudioBufferSource({ codec: 'aac', bitrate: AUDIO_BITRATE });
  output.addVideoTrack(video, { frameRate: FRAMES_PER_SECOND });
  output.addAudioTrack(sound);
  await output.start();
  await sound.add(audio);
  sound.close();

  const frameCount = Math.ceil(timeline.duration * FRAMES_PER_SECOND);
  let lastPercent = -1;
  for (let frame = 0; frame < frameCount; frame += 1) {
    const time = frame / FRAMES_PER_SECOND;
    const shot = timeline.shots[timeline.shotIndexAt(time)];
    renderer.draw(await stage.scene(shot.shotId), time - shot.start);
    await video.add(time, 1 / FRAMES_PER_SECOND);
    const percent = Math.floor((frame / frameCount) * 100);
    if (percent !== lastPercent) onProgress(percent);
    lastPercent = percent;
  }
  await output.finalize();
  renderer.dispose();
}

import Episode from '../../../../../shared/Episode';
import Script from '../../../../../shared/Script';
import Timeline from '../../../../../shared/Timeline';
import type { ProjectSnapshot } from '../../../bridge/bridge';
import ShotScene, { type ShotDefinition } from '../../../engine/ShotScene';
import ShotError from './ShotError';
import assetURL from './assetURL';
import loadModel from './loadModel';
import runCode, { describeCodeError } from './runCode';

const MAX_LIVE_SCENES = 8;

export default class EpisodeStage {
  readonly episode: Episode;

  readonly script: Script;

  readonly timeline: Timeline;

  private readonly scenes = new Map<string, Promise<ShotScene>>();

  constructor(readonly snapshot: ProjectSnapshot) {
    this.episode = Episode.parse(snapshot.episodeText);
    this.script = Script.parse(snapshot.scriptText);
    this.timeline = Timeline.build(this.script, this.episode.shots, snapshot.voice);
  }

  isMissing(shotId: string): boolean {
    const { code, error } = this.snapshot.shots[shotId];
    return code === null && error === null;
  }

  shotKey(shotId: string): string {
    const { code, error } = this.snapshot.shots[shotId];
    const shot = this.timeline.shots.find((candidate) => candidate.shotId === shotId)!;
    const words = shot.words.map(({ text, start }) => [text, (start - shot.start).toFixed(3)]);
    return JSON.stringify([code, error, (shot.end - shot.start).toFixed(3), words]);
  }

  scene(shotId: string): Promise<ShotScene> {
    const live = this.scenes.get(shotId);
    if (live) {
      this.scenes.delete(shotId);
      this.scenes.set(shotId, live);
      return live;
    }
    const scene = this.build(shotId);
    this.scenes.set(shotId, scene);
    if (this.scenes.size > MAX_LIVE_SCENES) {
      const [oldestId, oldest] = this.scenes.entries().next().value!;
      this.scenes.delete(oldestId);
      EpisodeStage.disposeScene(oldest);
    }
    return scene;
  }

  describeError(shotId: string, error: unknown): string {
    return describeCodeError(error, `shots/${shotId}.ts`, this.snapshot.shots[shotId]);
  }

  assetURL(path: string): string {
    return assetURL(this.snapshot.assetURL, path);
  }

  songURL(name: string): string {
    const song = this.snapshot.songs.find(({ fileName }) => fileName.normalize() === name.normalize());
    if (!song) throw new Error(`There's no song "${name}" in Your music. Run "tsmaker music" to see what's there.`);
    return song.url;
  }

  dispose(): void {
    this.scenes.forEach(EpisodeStage.disposeScene);
    this.scenes.clear();
  }

  private static disposeScene(scene: Promise<ShotScene>): void {
    void scene.then((built) => built.dispose(), () => {});
  }

  private async build(shotId: string): Promise<ShotScene> {
    const compiled = this.snapshot.shots[shotId];
    if (compiled.error) throw new ShotError(compiled.error);
    if (compiled.code === null) throw new ShotError(`shots/${shotId}.ts doesn't exist yet.`);
    const shot = this.timeline.shots.find((candidate) => candidate.shotId === shotId)!;
    try {
      const file = `shots/${shotId}.ts`;
      const { default: definition } = runCode(file, compiled.code);
      if (typeof definition !== 'function') {
        throw new ShotError(`${file} must "export default defineShot(...)".`);
      }
      return await ShotScene.build(
        definition as ShotDefinition, shot, (path) => loadModel(this.assetURL(path), path),
      );
    } catch (error) {
      throw new ShotError(this.describeError(shotId, error), { cause: error });
    }
  }
}

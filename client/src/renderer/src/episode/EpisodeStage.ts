import type * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import Episode from '../../../../../shared/Episode';
import Script from '../../../../../shared/Script';
import Timeline from '../../../../../shared/Timeline';
import type { ProjectSnapshot } from '../../../bridge/bridge';
import ShotScene from '../../../engine/ShotScene';
import ShotError from './ShotError';
import runShotCode, { describeShotError } from './runShotCode';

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
    return describeShotError(error, shotId, this.snapshot.shots[shotId]);
  }

  assetURL(path: string): string {
    return this.snapshot.assetURL + path.split('/').map(encodeURIComponent).join('/');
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
      const definition = runShotCode(shotId, compiled.code);
      return await ShotScene.build(definition, shot, (path) => this.loadModel(path));
    } catch (error) {
      throw new ShotError(this.describeError(shotId, error), { cause: error });
    }
  }

  private async loadModel(path: string): Promise<THREE.Group> {
    try {
      const { scene } = await new GLTFLoader().loadAsync(this.assetURL(path));
      scene.traverse((object) => { Object.assign(object, { castShadow: true, receiveShadow: true }); });
      return scene;
    } catch {
      throw new Error(`Can't load the model "${path}". Paths start at the project folder and end in .glb.`);
    }
  }
}

import FrameRenderer from '@engine/FrameRenderer';
import ShotScene, { type ShotDefinition } from '@engine/ShotScene';
import { sign, street } from '@engine/index';
import type { MoodName } from '@shared/catalog';
import type { TimelineShot } from '@shared/Timeline';
import estimateWords from '@shared/estimateWords';
import { resident, type ResidentName } from './cast';

export interface Law {
  rule: string;
  narrator: ResidentName;
  mood: MoodName;
}

const LINE_LENGTH = 12;

function signText(rule: string): string {
  const lines = ['ILLEGAL:'];
  rule.toUpperCase().split(' ').forEach((word) => {
    const last = lines.at(-1)!;
    if (lines.length > 1 && last.length + word.length < LINE_LENGTH) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  });
  return lines.join('\n');
}

/** The opening shots of a video about any law, made in the browser by the app's engine. */
export default class LawFilm {
  private readonly renderer = new FrameRenderer(540, 960);

  private shots: ShotScene[] = [];

  private time = 0;

  private buildCount = 0;

  get canvas(): HTMLCanvasElement {
    return this.renderer.canvas;
  }

  async film({ rule, narrator, mood }: Law): Promise<void> {
    this.buildCount += 1;
    const build = this.buildCount;
    await FrameRenderer.loadFont();
    const others = (['grandma', 'baker', 'child', 'teacher', 'narrator'] as const).filter((name) => name !== narrator);
    const definitions: [string, number, ShotDefinition][] = [
      ['In this town,', 0, ({ scene, camera, cue, mood: setMood }) => {
        setMood(mood);
        const people = [resident(others[0], [-0.95, 0, 0]), resident('mayor', [0, 0, -0.3]), resident(others[1], [0.95, 0, 0])];
        scene.add(street(), ...people);
        people[1].pose('present', { at: cue('town') });
        camera.frame(people, { size: 'full' }).pushIn(0.2);
      }],
      [`it’s illegal to ${rule}.`, 0.5, ({ scene, camera, cue, duration, mood: setMood }) => {
        setMood(mood);
        const boss = resident('mayor', [0.72, 0, 0.3], -18);
        const post = sign({ text: signText(rule), color: '#d8352c', at: [-0.35, 0.3, -0.5] });
        post.scale.setScalar(1.15);
        scene.add(street(), post, boss);
        boss.pose('crossArms', { at: cue('illegal') }).face('angry', { at: cue('illegal') }).jump({ at: cue('illegal'), height: 0.15 });
        camera.place([0, 1.8, 9.8], [0, 1.35, 0]).pushIn(0.16).shake({ at: Math.min(cue('illegal'), duration), amount: 0.04 });
      }],
      ['Except for me.', 1.4, ({ scene, camera, cue, mood: setMood }) => {
        setMood(mood);
        const me = resident(narrator);
        scene.add(street(), me);
        me.face('smug', { at: cue('me') }).pose('shrug', { at: cue('me') });
        camera.frame(me, { size: 'medium' }).pushIn(0.22);
      }],
    ];
    let start = 0;
    const shots = await Promise.all(definitions.map(([says, hold, definition], index) => {
      const words = says.split(' ');
      const times = estimateWords(words);
      const shot: TimelineShot = {
        shotId: `law-${index}`,
        start,
        end: start + times.at(-1)!.end + 0.15 + hold,
        firstWord: null,
        words: words.map((text, word) => ({ text, start: start + times[word].start, end: start + times[word].end })),
      };
      start = shot.end;
      return ShotScene.build(definition, shot, () => Promise.reject(new Error('No models here.')));
    }));
    if (build !== this.buildCount) {
      shots.forEach((shot) => shot.dispose());
      return;
    }
    this.shots.forEach((shot) => shot.dispose());
    this.shots = shots;
    this.time = 0;
  }

  /** Draws the next moment. Says when it has reached the end. */
  draw(seconds: number): boolean {
    const last = this.shots.at(-1);
    if (!last) return false;
    this.time += seconds;
    const isOver = this.time >= last.shot.end;
    if (isOver) this.time = 0;
    this.show(this.time);
    return isOver;
  }

  /** The sign, for people who prefer no motion. */
  drawStill(): void {
    const { shot } = this.shots[1];
    this.show(shot.end - 0.6);
  }

  dispose(): void {
    this.buildCount += 1;
    this.shots.forEach((shot) => shot.dispose());
    this.renderer.dispose();
  }

  private show(time: number): void {
    const scene = this.shots.find(({ shot }) => time < shot.end) ?? this.shots.at(-1)!;
    this.renderer.draw(scene, time - scene.shot.start);
  }
}

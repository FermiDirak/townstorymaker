import type { Shot } from './Episode';
import type Script from './Script';
import { spokenForm } from './Script';
import type { Voice } from './Voice';
import type { WordTime } from './alignWords';
import estimateWords from './estimateWords';
import matchScript, { type ScriptProblem, type ShotWords } from './matchScript';

export interface TimelineWord extends WordTime {
  text: string;
}

export interface TimelineShot {
  shotId: string;
  start: number;
  end: number;
  firstWord: number | null;
  words: TimelineWord[];
}

export interface VoiceSegment {
  file: string;
  offset: number;
  seconds: number;
  start: number;
}

const PARAGRAPH_PAUSE = 0.3;
const VOICE_TAIL = 0.12;
const JOIN_TOLERANCE = 0.001;

interface SourceWord extends WordTime {
  file: string | null;
  isLastInClip: boolean;
  cutBefore: number;
  cutAfter: number;
}

function toSources(times: WordTime[], file: string | null): SourceWord[] {
  return times.map(({ start, end }, index) => {
    const next = times[index + 1];
    return {
      start,
      end,
      file,
      isLastInClip: next === undefined,
      cutBefore: start,
      cutAfter: next ? next.start : end + (file ? VOICE_TAIL : 0),
    };
  });
}

function scriptSources(script: Script, voice: Voice): SourceWord[] {
  return script.paragraphs.flatMap((paragraph, paragraphIndex) => {
    const words = script.words.filter((word) => word.paragraphIndex === paragraphIndex);
    const clip = voice.clips[paragraphIndex];
    const isCurrent = clip?.text === paragraph && clip.words.length === words.length;
    const times = isCurrent ? clip.words : estimateWords(words.map(({ text }) => text));
    return toSources(times, isCurrent ? clip.file : null);
  });
}

export default class Timeline {
  private constructor(
    readonly shots: TimelineShot[],
    readonly voiceSegments: VoiceSegment[],
    readonly problems: ScriptProblem[],
    readonly isFullyVoiced: boolean,
  ) {}

  static build(script: Script, shots: Shot[], voice: Voice): Timeline {
    const match = matchScript(script, shots);
    const scriptWords = scriptSources(script, voice);
    const segments: VoiceSegment[] = [];
    let time = 0;

    const timelineShots = match.shots.map((shotWords, index): TimelineShot => {
      const start = time;
      const words = Timeline.sourcesFor(shotWords, scriptWords).map((source, wordIndex) => {
        const wordStart = time + (source.start - source.cutBefore);
        const seconds = source.cutAfter - source.cutBefore;
        if (source.file) Timeline.addSegment(segments, source, time);
        time += seconds + (source.isLastInClip ? PARAGRAPH_PAUSE : 0);
        return {
          text: shotWords.words[wordIndex],
          start: wordStart,
          end: wordStart + source.end - source.start,
        };
      });
      time += shots[index].hold ?? 0;
      return {
        shotId: shotWords.shotId, start, end: time, firstWord: shotWords.firstWord, words,
      };
    });

    return new Timeline(
      timelineShots,
      segments,
      match.problems,
      scriptWords.length > 0 && scriptWords.every(({ file }) => file !== null),
    );
  }

  private static sourcesFor({ firstWord, words }: ShotWords, scriptWords: SourceWord[]): SourceWord[] {
    if (firstWord === null) return toSources(estimateWords(words), null);
    return scriptWords.slice(firstWord, firstWord + words.length);
  }

  private static addSegment(segments: VoiceSegment[], source: SourceWord, start: number): void {
    const seconds = source.cutAfter - source.cutBefore;
    const last = segments.at(-1);
    const isContinuous = last
      && last.file === source.file
      && Math.abs(last.offset + last.seconds - source.cutBefore) < JOIN_TOLERANCE
      && Math.abs(last.start + last.seconds - start) < JOIN_TOLERANCE;
    if (isContinuous) last.seconds += seconds;
    else {
      segments.push({
        file: source.file!, offset: source.cutBefore, seconds, start,
      });
    }
  }

  get duration(): number {
    return this.shots.at(-1)?.end ?? 0;
  }

  shotIndexAt(time: number): number {
    const index = this.shots.findIndex(({ end }) => time < end);
    return index === -1 ? this.shots.length - 1 : index;
  }
}

export function findCue(shot: TimelineShot, cue: string): TimelineWord {
  const [word, occurrence = '1'] = cue.split('#');
  const matches = shot.words.filter(({ text }) => spokenForm(text) === spokenForm(word));
  const match = matches[Number(occurrence) - 1];
  if (match) return match;
  const available = shot.words.map(({ text }) => spokenForm(text)).join(', ');
  throw new Error(`Shot "${shot.shotId}" doesn't say "${cue}". Its words: ${available || 'none, it is silent'}`);
}

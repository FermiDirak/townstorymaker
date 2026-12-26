import type { SongCue } from './Episode';
import type { TimelineShot } from './Timeline';

const FADE_IN_SECONDS = 0.5;
const FADE_OUT_SECONDS = 1;
const CROSSFADE_SECONDS = 1;

export interface SongSpan {
  song: string;
  volume?: number;
  start: number;
  end: number;
  fadeIn: number;
  fadeOut: number;
}

/**
 * When each song plays: from the start of its shot until the next song, its "to" shot, or the end of the video.
 * Where one song leads straight into the next, they overlap for a crossfade with the cut in the middle.
 */
export default function songSpans(songs: SongCue[], shots: TimelineShot[]): SongSpan[] {
  const shotFor = (id: string) => shots.find(({ shotId }) => shotId === id)!;
  const videoEnd = shots.at(-1)?.end ?? 0;
  const inOrder = songs
    .map((cue) => ({ ...cue, start: shotFor(cue.from).start }))
    .sort((first, second) => first.start - second.start);
  const spans = inOrder.map(({
    song, volume, to, start,
  }, index) => {
    const lastMoment = to === undefined ? videoEnd : shotFor(to).end;
    const end = Math.min(lastMoment, inOrder[index + 1]?.start ?? videoEnd);
    const longestFade = (end - start) / 2;
    return {
      song, volume, start, end, longestFade,
    };
  }).filter(({ start, end }) => end > start);

  /** How far two songs reach past the cut between them, or 0 if there's a gap. */
  const overlap = (index: number) => {
    const [before, after] = [spans[index], spans[index + 1]];
    if (!before || !after || before.end < after.start) return 0;
    return Math.min(CROSSFADE_SECONDS / 2, before.longestFade, after.longestFade);
  };

  return spans.map(({
    song, volume, start, end, longestFade,
  }, index) => {
    const before = overlap(index - 1);
    const after = overlap(index);
    return {
      song,
      volume,
      start: start - before,
      end: end + after,
      fadeIn: before * 2 || Math.min(FADE_IN_SECONDS, longestFade),
      fadeOut: after * 2 || Math.min(FADE_OUT_SECONDS, longestFade),
    };
  });
}

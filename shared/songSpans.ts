import type { SongCue } from './Episode';
import type { TimelineShot } from './Timeline';

export interface SongSpan {
  song: string;
  volume?: number;
  start: number;
  end: number;
}

/** When each song plays: from the start of its shot until the next song, its "to" shot, or the end of the video. */
export default function songSpans(songs: SongCue[], shots: TimelineShot[]): SongSpan[] {
  const shotFor = (id: string) => shots.find(({ shotId }) => shotId === id)!;
  const videoEnd = shots.at(-1)?.end ?? 0;
  const inOrder = songs
    .map((cue) => ({ ...cue, start: shotFor(cue.from).start }))
    .sort((first, second) => first.start - second.start);
  return inOrder.map(({
    song, volume, to, start,
  }, index) => {
    const lastMoment = to === undefined ? videoEnd : shotFor(to).end;
    return {
      song, volume, start, end: Math.min(lastMoment, inOrder[index + 1]?.start ?? videoEnd),
    };
  });
}

import type { Shot } from '../../../../../shared/Episode';
import errorMessage from '../../../../../shared/errorMessage';
import type EpisodeStage from '../episode/EpisodeStage';
import EpisodeAudio, { type TimedSound } from '../episode/EpisodeAudio';

export interface EpisodeCheck {
  errors: string[];
  warnings: string[];
  sounds: TimedSound[];
}

export async function shotFaceProblems(stage: EpisodeStage, shotId: string): Promise<string[]> {
  const scene = await stage.scene(shotId);
  const moments = [0.05, scene.duration / 2, Math.max(0, scene.duration - 0.1)];
  return [...new Set(moments.flatMap((time) => scene.faceProblems(time)))];
}

export default async function checkEpisode(stage: EpisodeStage): Promise<EpisodeCheck> {
  const { episode, timeline, snapshot } = stage;
  const errors: string[] = [];
  const warnings: string[] = [];
  const sounds: TimedSound[] = [];
  if (episode.shots.length === 0) errors.push('There are no shots in episode.json yet.');
  timeline.problems.forEach(({ shotId, message }) => {
    errors.push(shotId ? `Shot ${shotId}: ${message}` : message);
  });

  const missing = episode.shots.filter(({ id }) => stage.isMissing(id)).map(({ id }) => id);
  if (missing.length > 0) {
    errors.push(`No code yet for ${missing.length} of ${episode.shots.length} shots: ${missing.join(', ')}. Add shots/<id>.ts for each.`);
  }

  for (const { id } of episode.shots) {
    if (!stage.isMissing(id)) {
      try {
        const scene = await stage.scene(id);
        sounds.push(...scene.soundCues.map((cue) => ({ ...cue, shotId: id })));
        warnings.push(...(await shotFaceProblems(stage, id)).map((problem) => `Shot ${id}: ${problem}.`));
      } catch (error) {
        errors.push(`Shot ${id}: ${stage.describeError(id, error)}`);
      }
    }
  }

  const audio = new EpisodeAudio(stage);
  const audioFiles = new Set([
    ...episode.music.map(({ file }) => file),
    ...sounds.map(({ sound }) => sound).filter((sound) => /\.\w+$/.test(sound)),
    ...timeline.voiceSegments.map(({ file }) => file),
    ...episode.shots.flatMap(({ lines = [] }) => lines.flatMap(({ voice }) => voice ?? [])),
  ]);
  const songs = new Set(episode.songs.map(({ song }) => song));
  const failures = await Promise.allSettled([
    ...[...audioFiles].map((file) => audio.load(file)),
    ...[...songs].map((song) => audio.loadSong(song)),
  ]);
  failures.forEach((failure) => {
    if (failure.status === 'rejected') errors.push(errorMessage(failure.reason));
  });
  if (!timeline.isFullyVoiced) {
    const hasVoice = snapshot.voice.lines.length > 0 || snapshot.voice.clips.some((clip) => clip !== null);
    warnings.push(hasVoice
      ? 'The script or a recording changed after the voice was made. Run "tsmaker voice" again.'
      : 'There is no voice yet, so timing is estimated. Run "tsmaker voice".');
  }
  const isUnrecorded = ({ says, lines }: Shot) => says !== undefined && !lines?.every(({ voice }) => voice);
  const unrecorded = episode.shots.filter(isUnrecorded).map(({ id }) => id);
  const spokenCount = episode.shots.filter(({ says }) => says !== undefined).length;
  if (unrecorded.length > 0 && unrecorded.length < spokenCount) {
    warnings.push(`Some lines have no recording of their own yet: ${unrecorded.join(', ')}.`);
  }
  return { errors, warnings, sounds };
}

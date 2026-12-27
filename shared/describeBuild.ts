export interface BuildProgress {
  hasScript: boolean;
  isVoiced: boolean;
  hasAssets: boolean;
  /** The characters made so far, newest first. */
  characters: string[];
  shotCount: number;
  builtCount: number;
}

/** Agents build a shot or two early to try out the characters, so shots only count as started after this share. */
const SHOTS_STARTED = 0.2;
const MAX_NAMES = 3;

/** What the agent is working on, worked out from the files it has made. Null when nothing is left to build. */
export default function describeBuild({
  hasScript, isVoiced, hasAssets, characters, shotCount, builtCount,
}: BuildProgress): string | null {
  if (shotCount === 0) return hasScript ? 'Planning your video' : null;
  if (builtCount === shotCount) return null;
  if (builtCount > shotCount * SHOTS_STARTED) return `Building the shots: ${builtCount} of ${shotCount}`;
  if (characters.length > 0) return `Making the characters: ${characters.slice(0, MAX_NAMES).join(', ')}`;
  if (!isVoiced && !hasAssets && builtCount === 0) return 'Recording the voices';
  return 'Making the characters and places';
}

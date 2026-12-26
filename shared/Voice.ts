import type { WordTime } from './alignWords';

export interface VoiceClip {
  text: string;
  file: string;
  words: WordTime[];
}

export interface Voice {
  /** One for each paragraph of the script. */
  clips: (VoiceClip | null)[];
  /** The shots' own recordings, one for each line. */
  lines: VoiceClip[];
}

export const NO_VOICE: Voice = { clips: [], lines: [] };

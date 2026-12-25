import type { WordTime } from './alignWords';

export interface VoiceClip {
  text: string;
  file: string;
  words: WordTime[];
}

export interface Voice {
  clips: (VoiceClip | null)[];
}

export const NO_VOICE: Voice = { clips: [] };

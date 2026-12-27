import type Episode from './Episode';
import type Script from './Script';
import unrecordedParagraphs from './unrecordedParagraphs';

/** The Mac's `say` command, or the speech built into Windows. */
const COMPUTER_VOICE = /^\s*(\/usr\/bin\/)?say\s|System\.Speech/i;

/** Whether the computer's built-in voice reads any of the story. */
export default function usesComputerVoice(script: Script, { shots, voice }: Episode): boolean {
  if (voice.files?.length) return false;
  if (voice.command && !COMPUTER_VOICE.test(voice.command)) return false;
  return unrecordedParagraphs(script, shots).includes(true);
}

import type { Shot } from './Episode';
import type Script from './Script';
import { splitWords } from './Script';
import matchScript from './matchScript';

/** Which paragraphs still have words without their own recording. */
export default function unrecordedParagraphs(script: Script, shots: Shot[]): boolean[] {
  const recorded = new Set<number>();
  matchScript(script, shots).shots.forEach(({ firstWord }, index) => {
    if (firstWord === null) return;
    let word = firstWord;
    shots[index].lines?.forEach(({ says, voice }) => {
      splitWords(says).forEach(() => {
        if (voice) recorded.add(word);
        word += 1;
      });
    });
  });
  return script.paragraphs.map((_, paragraph) => (
    script.words.some(({ paragraphIndex }, word) => paragraphIndex === paragraph && !recorded.has(word))
  ));
}

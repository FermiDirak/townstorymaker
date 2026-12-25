import type { Shot } from './Episode';
import type Script from './Script';
import { splitWords, spokenForm } from './Script';

export interface ShotWords {
  shotId: string;
  firstWord: number | null;
  words: string[];
}

export interface ScriptProblem {
  shotId: string | null;
  message: string;
}

export interface ScriptMatch {
  shots: ShotWords[];
  problems: ScriptProblem[];
}

const EXCERPT_LENGTH = 8;

function excerpt(words: string[]): string {
  const ending = words.length > EXCERPT_LENGTH ? '...' : '';
  return `"${words.slice(0, EXCERPT_LENGTH).join(' ')}${ending}"`;
}

function isMatchAt(script: Script, spoken: string[], start: number): boolean {
  return spoken.every((word, offset) => script.words[start + offset]?.spoken === word);
}

export default function matchScript(script: Script, shots: Shot[]): ScriptMatch {
  const problems: ScriptProblem[] = [];
  const scriptText = (from: number, to: number) => (
    excerpt(script.words.slice(from, to).map(({ text }) => text))
  );
  let cursor = 0;

  const matchedShots = shots.map(({ id, says = '' }): ShotWords => {
    const words = splitWords(says);
    if (words.length === 0) return { shotId: id, firstWord: null, words };
    const spoken = words.map(spokenForm);
    let start = cursor;
    while (start < script.words.length && !isMatchAt(script, spoken, start)) start += 1;
    if (start >= script.words.length) {
      const next = cursor < script.words.length
        ? `The script continues with ${scriptText(cursor, script.words.length)}.`
        : 'The script has already ended.';
      problems.push({ shotId: id, message: `Its words ${excerpt(words)} aren't next in script.md. ${next}` });
      return { shotId: id, firstWord: null, words };
    }
    if (start > cursor) {
      problems.push({ shotId: id, message: `Nothing covers ${scriptText(cursor, start)} before this shot.` });
    }
    cursor = start + words.length;
    return { shotId: id, firstWord: start, words };
  });

  if (cursor < script.words.length) {
    problems.push({
      shotId: null,
      message: `No shot covers the script from ${scriptText(cursor, script.words.length)} on.`,
    });
  }
  return { shots: matchedShots, problems };
}

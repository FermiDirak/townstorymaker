import type EpisodeStage from '../episode/EpisodeStage';

export interface ScriptLineWord {
  text: string;
  isDialogue: boolean;
}

export interface ScriptLineContent {
  key: string;
  shotId: string | null;
  isParagraphStart: boolean;
  words: ScriptLineWord[];
}

export default function scriptLines({ script, timeline }: EpisodeStage): ScriptLineContent[] {
  let isInsideQuotes = false;
  const words = script.words.map(({ text, paragraphIndex }, index): ScriptLineWord => {
    if (paragraphIndex !== script.words[index - 1]?.paragraphIndex) isInsideQuotes = false;
    const isDialogue = isInsideQuotes || /^["“]/.test(text);
    if ((text.match(/["“”]/g)?.length ?? 0) % 2 === 1) isInsideQuotes = !isInsideQuotes;
    return { text, isDialogue };
  });
  const isStart = (index: number) => (
    script.words[index].paragraphIndex !== script.words[index - 1]?.paragraphIndex
  );
  let covered = 0;
  const lines = timeline.shots.map(({ shotId, firstWord, words: shotWords }): ScriptLineContent => {
    if (firstWord === null) {
      return {
        key: shotId,
        shotId,
        isParagraphStart: false,
        words: shotWords.map(({ text }) => ({ text, isDialogue: false })),
      };
    }
    covered = firstWord + shotWords.length;
    return {
      key: shotId, shotId, isParagraphStart: isStart(firstWord), words: words.slice(firstWord, covered),
    };
  });
  for (let start = covered; start < words.length;) {
    let end = start + 1;
    while (end < words.length && !isStart(end)) end += 1;
    lines.push({
      key: `script-${start}`, shotId: null, isParagraphStart: isStart(start), words: words.slice(start, end),
    });
    start = end;
  }
  return lines;
}

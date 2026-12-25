import { estimateWordSeconds } from './estimateWords';

export interface WordTime {
  start: number;
  end: number;
}

interface Span {
  start: number;
  end: number;
}

interface Phrase {
  words: string[];
  weight: number;
}

const FRAME_SECONDS = 0.01;
const MIN_PAUSE_SECONDS = 0.09;
const SILENCE_RATIO = 0.04;

function loudness(samples: Float32Array, sampleRate: number): Float32Array {
  const frameLength = Math.round(sampleRate * FRAME_SECONDS);
  const frames = new Float32Array(Math.floor(samples.length / frameLength));
  for (let frame = 0; frame < frames.length; frame += 1) {
    let sum = 0;
    for (let index = 0; index < frameLength; index += 1) {
      sum += samples[frame * frameLength + index] ** 2;
    }
    frames[frame] = Math.sqrt(sum / frameLength);
  }
  return frames;
}

function findSpeech(samples: Float32Array, sampleRate: number): Span[] {
  const levels = loudness(samples, sampleRate);
  const sorted = Float32Array.from(levels).sort();
  const loud = sorted[Math.floor(sorted.length * 0.95)] ?? 0;
  if (loud === 0) return [];
  const threshold = loud * SILENCE_RATIO;
  const spans: Span[] = [];
  levels.forEach((level, frame) => {
    if (level < threshold) return;
    const start = frame * FRAME_SECONDS;
    const previous = spans.at(-1);
    if (previous && start - previous.end < MIN_PAUSE_SECONDS) previous.end = start + FRAME_SECONDS;
    else spans.push({ start, end: start + FRAME_SECONDS });
  });
  return spans;
}

function splitPhrases(words: string[]): Phrase[] {
  const phrases: Phrase[] = [];
  let current: string[] = [];
  words.forEach((word, index) => {
    current.push(word);
    if (/[.,!?;:…—][^\p{L}\p{N}]*$/u.test(word) || index === words.length - 1) {
      phrases.push({
        words: current,
        weight: current.reduce((total, item) => total + estimateWordSeconds(item), 0),
      });
      current = [];
    }
  });
  return phrases;
}

function assignSpans(phrases: Phrase[], spans: Span[]): Span[] {
  const spokenSeconds = spans.reduce((total, { start, end }) => total + end - start, 0);
  const expectedSeconds = phrases.reduce((total, { weight }) => total + weight, 0);
  const pace = spokenSeconds / expectedSeconds;
  const cheapestCost = phrases.map(() => Array.from(spans, () => Infinity));
  const from = phrases.map(() => Array.from(spans, () => -1));
  const cost = (phrase: number, first: number, last: number) => {
    const seconds = spans.slice(first, last + 1)
      .reduce((total, { start, end }) => total + end - start, 0);
    return Math.log(seconds / (phrases[phrase].weight * pace)) ** 2 * phrases[phrase].weight;
  };
  phrases.forEach((_, phrase) => {
    for (let last = phrase; last < spans.length; last += 1) {
      for (let first = phrase; first <= last; first += 1) {
        const before = phrase === 0 ? 0 : cheapestCost[phrase - 1][first - 1];
        const isStart = phrase > 0 || first === 0;
        const total = isStart ? before + cost(phrase, first, last) : Infinity;
        if (total < cheapestCost[phrase][last]) {
          cheapestCost[phrase][last] = total;
          from[phrase][last] = first;
        }
      }
    }
  });
  const result: Span[] = [];
  let last = spans.length - 1;
  for (let phrase = phrases.length - 1; phrase >= 0; phrase -= 1) {
    const first = from[phrase][last];
    result.unshift({ start: spans[first].start, end: spans[last].end });
    last = first - 1;
  }
  return result;
}

function mergeClosestPhrases(phrases: Phrase[], count: number): Phrase[] {
  const merged = [...phrases];
  while (merged.length > count) {
    let lightest = 0;
    for (let index = 1; index < merged.length - 1; index += 1) {
      const weight = merged[index].weight + merged[index + 1].weight;
      if (weight < merged[lightest].weight + merged[lightest + 1].weight) lightest = index;
    }
    const [left, right] = merged.splice(lightest, 2);
    merged.splice(lightest, 0, {
      words: [...left.words, ...right.words], weight: left.weight + right.weight,
    });
  }
  return merged;
}

export default function alignWords(
  words: string[], samples: Float32Array, sampleRate: number,
): WordTime[] {
  if (words.length === 0) return [];
  const spans = findSpeech(samples, sampleRate);
  if (spans.length === 0) throw new Error('The recording is silent.');
  const phrases = mergeClosestPhrases(splitPhrases(words), spans.length);
  return assignSpans(phrases, spans).flatMap(({ start, end }, index) => {
    const { words: phraseWords, weight } = phrases[index];
    let time = start;
    return phraseWords.map((word) => {
      const seconds = (estimateWordSeconds(word) / weight) * (end - start);
      const wordTime = { start: time, end: time + seconds };
      time += seconds;
      return wordTime;
    });
  });
}

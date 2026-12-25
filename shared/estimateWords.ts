import { spokenForm } from './Script';
import type { WordTime } from './alignWords';

const DIGIT_SECONDS = 0.2;

export function estimateWordSeconds(word: string): number {
  const spoken = spokenForm(word);
  const digits = spoken.replace(/\D/g, '').length;
  return 0.1 + (spoken.length - digits) * 0.05 + digits * DIGIT_SECONDS;
}

function pauseAfter(word: string): number {
  if (/[.!?…][^\p{L}\p{N}]*$/u.test(word)) return 0.3;
  return /[,;:—][^\p{L}\p{N}]*$/u.test(word) ? 0.15 : 0;
}

export default function estimateWords(words: string[]): WordTime[] {
  let time = 0;
  return words.map((word) => {
    const start = time;
    const end = start + estimateWordSeconds(word);
    time = end + pauseAfter(word);
    return { start, end };
  });
}

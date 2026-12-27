import { readFileSync } from 'node:fs';

/** Some Windows tools put an invisible mark at the start of a text file, which isn't part of the text. */
export default function readText(path: string): string {
  return readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
}

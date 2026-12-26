import { renameSync, writeFileSync } from 'node:fs';

/** Writes a whole new file, then swaps it in, so quitting midway can't leave it half written. */
export default function replaceFile(path: string, text: string): void {
  const newPath = `${path}.new`;
  writeFileSync(newPath, text);
  renameSync(newPath, path);
}

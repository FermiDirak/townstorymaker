import { existsSync } from 'node:fs';
import { extname } from 'node:path';

/** The same path, or "name-2.mp4", "name-3.mp4" and so on if it's taken. */
export default function freePath(path: string): string {
  const type = extname(path);
  const name = path.slice(0, path.length - type.length);
  let free = path;
  for (let copy = 2; existsSync(free); copy += 1) free = `${name}-${copy}${type}`;
  return free;
}

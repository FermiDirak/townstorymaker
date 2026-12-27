import { existsSync } from 'node:fs';
import { rename } from 'node:fs/promises';
import { extname } from 'node:path';

const IN_USE = ['EPERM', 'EBUSY', 'EACCES'];

/**
 * Gives a finished file its real name, and returns its path. Windows can't replace a video that's open
 * in a player, so then the new one is saved beside it, as "name 2.mp4".
 */
export default async function moveIntoPlace(finishedPath: string, path: string): Promise<string> {
  try {
    await rename(finishedPath, path);
    return path;
  } catch (error) {
    if (!existsSync(path) || !IN_USE.includes((error as NodeJS.ErrnoException).code ?? '')) throw error;
  }
  const type = extname(path);
  const name = path.slice(0, path.length - type.length);
  let copy = 2;
  while (existsSync(`${name} ${copy}${type}`)) copy += 1;
  const freePath = `${name} ${copy}${type}`;
  await rename(finishedPath, freePath);
  return freePath;
}

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { Screenshot } from '../bridge/bridge';
import type Project from '../../../shared/Project';
import freePath from './freePath';

/** Saves it beside the exported videos without replacing older ones, and returns its path. */
export default async function saveScreenshot(
  { renderPath }: Project, { png, shotNumber }: Screenshot,
): Promise<string> {
  const path = freePath(`${renderPath.replace(/\.mp4$/, '')}-shot-${shotNumber}.png`);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, png);
  return path;
}

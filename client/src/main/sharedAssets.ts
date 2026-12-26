import { app } from 'electron';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const SHARED_ASSETS = 'sharedAssets';
export const EXAMPLES = 'examples';
export const MUSIC = 'music';

const FOLDERS = ['faces', 'hair', 'shirts', 'pants', 'accessories', EXAMPLES, MUSIC];

/** One folder of faces, hair, clothes and music, kept with the app's own files, that every project can use. */
export function sharedAssetsFolder(): string {
  return join(app.getPath('userData'), SHARED_ASSETS);
}

export function createSharedAssets(): void {
  FOLDERS.forEach((folder) => mkdirSync(join(sharedAssetsFolder(), folder), { recursive: true }));
}

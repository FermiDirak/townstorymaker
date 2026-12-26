import { app } from 'electron';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const SHARED_ASSETS = 'sharedAssets';
export const EXAMPLES = 'examples';

const FOLDERS = ['faces', 'hair', 'shirts', 'pants', 'accessories', EXAMPLES];

/** One folder of faces, hair and clothes, kept with the app's own files, that every project can import from. */
export function sharedAssetsFolder(): string {
  return join(app.getPath('userData'), SHARED_ASSETS);
}

export function createSharedAssets(): void {
  FOLDERS.forEach((folder) => mkdirSync(join(sharedAssetsFolder(), folder), { recursive: true }));
}

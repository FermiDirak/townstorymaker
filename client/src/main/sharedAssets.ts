import { app } from 'electron';
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const SHARED_ASSETS = 'sharedAssets';
export const EXAMPLES = 'examples';
export const MUSIC = 'music';

const FOLDERS = ['faces', 'hair', 'shirts', 'pants', 'accessories', EXAMPLES, MUSIC];

/** One folder of faces, hair, clothes and music, kept with the app's own files, that every project can use. */
export function sharedAssetsFolder(): string {
  return join(app.getPath('userData'), SHARED_ASSETS);
}

/** A new user starts with the examples that come with the app. After that, the folder is theirs to change. */
export function createSharedAssets(): void {
  if (!existsSync(join(sharedAssetsFolder(), EXAMPLES))) {
    cpSync(join(app.getAppPath(), 'resources', SHARED_ASSETS), sharedAssetsFolder(), { recursive: true, force: false });
  }
  FOLDERS.forEach((folder) => mkdirSync(join(sharedAssetsFolder(), folder), { recursive: true }));
}

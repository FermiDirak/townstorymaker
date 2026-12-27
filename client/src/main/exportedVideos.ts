import { nativeImage } from 'electron';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { ExportedVideo } from '../bridge/bridge';

export const EXPORTS = 'renders';

const THUMBNAIL_SIZE = { width: 144, height: 256 };

/** The videos in the project's exports folder, newest first. */
export function exportedVideos(projectFolder: string): ExportedVideo[] {
  const folder = join(projectFolder, EXPORTS);
  let fileNames: string[] = [];
  try {
    fileNames = readdirSync(folder);
  } catch {
    // The folder isn't there until the first export.
  }
  return fileNames
    .filter((fileName) => fileName.endsWith('.mp4'))
    .flatMap((fileName) => {
      const stats = statSync(join(folder, fileName), { throwIfNoEntry: false });
      return stats?.isFile() ? [{ fileName, exportedAt: stats.mtimeMs, bytes: stats.size }] : [];
    })
    .sort((a, b) => b.exportedAt - a.exportedAt);
}

/** The same picture the computer's file browser shows, or null if it can't make one. */
export async function exportThumbnail(path: string): Promise<string | null> {
  try {
    return (await nativeImage.createThumbnailFromPath(path, THUMBNAIL_SIZE)).toDataURL();
  } catch {
    return null;
  }
}

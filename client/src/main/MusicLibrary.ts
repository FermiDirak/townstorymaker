import { shell } from 'electron';
import {
  constants, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync,
} from 'node:fs';
import {
  basename, dirname, extname, join,
} from 'node:path';
import type { Song } from '../bridge/bridge';
import type ProjectAssets from './ProjectAssets';
import { MUSIC, sharedAssetsFolder } from './sharedAssets';

export const AUDIO_TYPES = ['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac'];

function isAudio(path: string): boolean {
  return AUDIO_TYPES.includes(extname(path).toLowerCase());
}

/** The songs every project shares. */
export default class MusicLibrary {
  get folder(): string {
    return join(sharedAssetsFolder(), MUSIC);
  }

  get fileNames(): string[] {
    if (!existsSync(this.folder)) return [];
    return readdirSync(this.folder, { withFileTypes: true })
      .filter((entry) => entry.isFile() && isAudio(entry.name) && !entry.name.startsWith('.'))
      .map(({ name }) => name)
      .sort((first, second) => first.localeCompare(second, undefined, { numeric: true }));
  }

  songs(assets: ProjectAssets): Song[] {
    const folderURL = assets.urlFor(this.folder);
    return this.fileNames.map((fileName) => ({ fileName, url: folderURL + encodeURIComponent(fileName) }));
  }

  add(paths: string[]): void {
    mkdirSync(this.folder, { recursive: true });
    const songs = paths.filter(isAudio);
    songs
      .filter((path) => dirname(path) !== this.folder)
      .forEach((path) => {
        if (!this.has(path)) copyFileSync(path, this.freePath(basename(path)), constants.COPYFILE_EXCL);
      });
    const others = paths.filter((path) => !songs.includes(path)).map((path) => basename(path));
    if (others.length > 0) {
      throw new Error(`Can't add ${others.join(', ')}. Music files end in ${AUDIO_TYPES.join(', ')}.`);
    }
  }

  async delete(fileName: string): Promise<void> {
    if (this.fileNames.includes(fileName)) await shell.trashItem(join(this.folder, fileName));
  }

  /** Whether the same song is already here, under any name. */
  private has(path: string): boolean {
    const { size } = statSync(path);
    const sameSize = this.fileNames
      .map((fileName) => join(this.folder, fileName))
      .filter((saved) => statSync(saved).size === size);
    if (sameSize.length === 0) return false;
    const song = readFileSync(path);
    return sameSize.some((saved) => readFileSync(saved).equals(song));
  }

  private freePath(fileName: string): string {
    const type = extname(fileName);
    const name = basename(fileName, type);
    let path = join(this.folder, fileName);
    for (let copy = 2; existsSync(path); copy += 1) path = join(this.folder, `${name} ${copy}${type}`);
    return path;
  }
}

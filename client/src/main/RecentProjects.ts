import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import replaceFile from './replaceFile';

const MAX_RECENT_PROJECTS = 10;

export default class RecentProjects {
  private saved: string[];

  constructor(private readonly path: string) {
    this.saved = RecentProjects.read(path);
  }

  get folders(): string[] {
    return this.saved.filter((folder) => existsSync(join(folder, 'episode.json')));
  }

  add(folder: string): void {
    this.save([folder, ...this.saved.filter((saved) => saved !== folder)].slice(0, MAX_RECENT_PROJECTS));
  }

  clear(): void {
    this.save([]);
  }

  private save(folders: string[]): void {
    this.saved = folders;
    replaceFile(this.path, JSON.stringify(folders, null, 2));
  }

  private static read(path: string): string[] {
    try {
      const folders: unknown = JSON.parse(readFileSync(path, 'utf8'));
      return Array.isArray(folders) ? folders.filter((folder) => typeof folder === 'string') : [];
    } catch {
      return [];
    }
  }
}

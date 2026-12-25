import { existsSync, readdirSync, statSync } from 'node:fs';
import { extname, join, sep } from 'node:path';
import type { AssetFile, AssetLibrary } from '../bridge/bridge';
import type ProjectAssets from './ProjectAssets';
import compileCode from './compileCode';

const FOLDER = 'assets';
const TYPES = ['.ts', '.glb', '.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac'];

export default async function loadLibrary(folder: string, assets: ProjectAssets): Promise<AssetLibrary> {
  const root = join(folder, FOLDER);
  const names = existsSync(root) ? readdirSync(root, { recursive: true, encoding: 'utf8' }) : [];
  const paths = names
    .filter((name) => TYPES.includes(extname(name).toLowerCase()) && !name.endsWith('.d.ts'))
    .map((name) => [FOLDER, ...name.split(sep)].join('/'))
    .sort((first, second) => first.localeCompare(second));
  const files = await Promise.all(paths.map(async (path): Promise<AssetFile> => ({
    path,
    modifiedAt: statSync(join(folder, path), { throwIfNoEntry: false })?.mtimeMs ?? 0,
    compiled: path.endsWith('.ts') ? await compileCode(folder, path) : null,
  })));
  return { assetURL: assets.urlFor(folder), files };
}

import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, sep } from 'node:path';
import type { AssetFile, AssetLibrary } from '../bridge/bridge';
import { AUDIO_TYPES } from './MusicLibrary';
import type ProjectAssets from './ProjectAssets';
import compileCode from './compileCode';
import { EXAMPLES, SHARED_ASSETS, sharedAssetsFolder } from './sharedAssets';

const PROJECT_TYPES = ['.ts', '.glb', ...AUDIO_TYPES];
/** Models and sounds are loaded by their path in the project, so shots can't use them from anywhere else. */
const EXAMPLE_TYPES = ['.ts'];

function pathsIn(folder: string, subfolder: string, types: string[]): string[] {
  const root = join(folder, subfolder);
  const names = existsSync(root) ? readdirSync(root, { recursive: true, encoding: 'utf8' }) : [];
  return names
    .filter((name) => types.includes(extname(name).toLowerCase()) && !name.endsWith('.d.ts'))
    .map((name) => [subfolder, ...name.split(sep)].join('/'))
    .sort((first, second) => first.localeCompare(second));
}

async function openFile(folder: string, path: string, isExample: boolean): Promise<AssetFile> {
  return {
    path,
    isExample,
    modifiedAt: statSync(join(folder, path), { throwIfNoEntry: false })?.mtimeMs ?? 0,
    compiled: path.endsWith('.ts') ? await compileCode(folder, path) : null,
  };
}

/** The project's own assets, then the examples every project shares. */
export default async function loadLibrary(folder: string, assets: ProjectAssets): Promise<AssetLibrary> {
  const appFolder = dirname(sharedAssetsFolder());
  const files = await Promise.all([
    ...pathsIn(folder, 'assets', PROJECT_TYPES).map((path) => openFile(folder, path, false)),
    ...pathsIn(appFolder, `${SHARED_ASSETS}/${EXAMPLES}`, EXAMPLE_TYPES).map((path) => openFile(appFolder, path, true)),
  ]);
  return { assetURL: assets.urlFor(folder), files };
}

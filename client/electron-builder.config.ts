import type { AfterPackContext, Configuration } from 'electron-builder';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

export const UPDATES_URL = 'https://updates.townstorymaker.com';

const SHARED_ASSETS = 'resources/sharedAssets';

/** Only what's listed ends up in the app, so local files like .env can't. Each system also needs its own copy of esbuild. */
const files = (...otherSystems: string[]) => [
  'out/**', 'package.json',
  // On its own, because electron-builder leaves .obj files out of the main list.
  { from: SHARED_ASSETS, to: SHARED_ASSETS, filter: ['**/*', '!**/.DS_Store'] },
  ...otherSystems.map((system) => `!**/node_modules/@esbuild/${system}/**`),
];

const filesIn = (folder: string) => readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((path) => !path.endsWith('.DS_Store'));

/** Stops the build if a starter file is missing, or if anything that isn't part of the app got in. */
function checkFiles({ packager, appOutDir }: AfterPackContext): void {
  const app = join(packager.getResourcesDir(appOutDir), 'app');
  const extras = readdirSync(app).filter((name) => !['out', 'resources', 'package.json', 'node_modules'].includes(name));
  if (extras.length > 0) throw new Error(`These don't belong in the app: ${extras.join(', ')}`);
  const packed = new Set(filesIn(join(app, SHARED_ASSETS)));
  const missing = filesIn(join(packager.projectDir, SHARED_ASSETS)).filter((path) => !packed.has(path));
  if (missing.length > 0) throw new Error(`These are missing from the app: ${missing.join(', ')}`);
}

const config: Configuration = {
  // Updates and permissions are tied to this, so it can't change once people have the app.
  appId: 'com.townstorymaker.studio',
  directories: { output: 'dist', buildResources: 'resources' },
  afterPack: checkFiles,
  // esbuild is a program of its own, and the system can't run it from inside an archive.
  asar: false,
  npmRebuild: false,
  // The default Windows installer tool only runs on Intel Macs.
  toolsets: { nsis: '1.2.1' },
  electronLanguages: ['en'],
  artifactName: 'TownStorymaker-Studio-${version}.${ext}',
  publish: { provider: 'generic', url: UPDATES_URL },
  mac: {
    category: 'public.app-category.video',
    // The disk image is for new users. The app updates itself from the zip.
    target: ['dmg', 'zip'].map((target) => ({ target, arch: 'universal' })),
    // Both kinds of Mac get both copies of esbuild, and it picks the right one.
    x64ArchFiles: '**/@esbuild/**',
    files: files('win32-*'),
  },
  win: {
    // Windows on Arm can run this too.
    target: [{ target: 'nsis', arch: 'x64' }],
    files: files('darwin-*', 'win32-arm64', 'win32-ia32'),
  },
};

export default config;

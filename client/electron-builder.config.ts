import type { Configuration } from 'electron-builder';

export const UPDATES_URL = 'https://updates.townstorymaker.com';

const config: Configuration = {
  // Updates and permissions are tied to this, so it can't change once people have the app.
  appId: 'com.townstorymaker.studio',
  directories: { output: 'dist', buildResources: 'resources' },
  // Only what's listed here ends up in the app, so local files like .env can't.
  files: ['out/**', 'resources/sharedAssets/**', 'package.json'],
  // esbuild is a program of its own, and the system can't run it from inside an archive.
  asar: false,
  npmRebuild: false,
  electronLanguages: ['en'],
  artifactName: 'TownStorymaker-Studio-${version}.${ext}',
  publish: { provider: 'generic', url: UPDATES_URL },
  mac: {
    category: 'public.app-category.video',
    // The disk image is for new users. The app updates itself from the zip.
    target: ['dmg', 'zip'].map((target) => ({ target, arch: 'universal' })),
    // Both kinds of Mac get both copies of esbuild, and it picks the right one.
    x64ArchFiles: '**/@esbuild/**',
  },
};

export default config;

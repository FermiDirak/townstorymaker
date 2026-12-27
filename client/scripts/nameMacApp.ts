import { execFileSync } from 'node:child_process';
import { utimesSync } from 'node:fs';
import { join } from 'node:path';
import { productName } from '../package.json';

// macOS takes the name in the menu bar from the app bundle, so app.setName() can't change it.
// Without this, it says "Electron" when the app runs from source.
const BUNDLE = join(import.meta.dirname, '../node_modules/electron/dist/Electron.app');
const INFO = join(BUNDLE, 'Contents/Info.plist');
const NAME_KEYS = ['CFBundleName', 'CFBundleDisplayName'];

function plutil(...args: string[]): string {
  return execFileSync('/usr/bin/plutil', [...args, INFO], { encoding: 'utf8' }).trim();
}

function nameMacApp(): void {
  const outdated = NAME_KEYS.filter((key) => plutil('-extract', key, 'raw') !== productName);
  if (outdated.length === 0) return;
  outdated.forEach((key) => plutil('-replace', key, '-string', productName));
  // macOS remembers the old name until the bundle changes.
  const now = new Date();
  utimesSync(BUNDLE, now, now);
}

if (process.platform === 'darwin') nameMacApp();

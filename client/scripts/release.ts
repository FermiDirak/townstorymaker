import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { UPDATES_URL } from '../electron-builder.config';
import { productName, version } from '../package.json';

const CLIENT = join(import.meta.dirname, '..');
const DIST = join(CLIENT, 'dist');
const APP = join(DIST, 'mac-universal', `${productName}.app`);
const FILE = `TownStorymaker-Studio-${version}`;
const LATEST = { mac: 'latest-mac.yml', windows: 'latest.yml' };
const MAX_UPLOAD_BYTES = 300_000_000;

function setting(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} in client/.env.local. See .env.example.`);
  return value;
}

function run(command: string, ...args: string[]): void {
  execFileSync(command, args, { cwd: CLIENT, stdio: 'inherit' });
}

async function publishedVersion(): Promise<string | null> {
  const response = await fetch(`${UPDATES_URL}/${LATEST.mac}?now=${Date.now()}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Can't check the published version: ${UPDATES_URL} answered ${response.status}.`);
  return /^version: (.+)$/m.exec(await response.text())![1];
}

async function checkIsNew(): Promise<void> {
  const published = await publishedVersion();
  if (published && version.localeCompare(published, 'en', { numeric: true }) <= 0) {
    throw new Error(`Version ${published} is already out. Raise the version in client/package.json from ${version}.`);
  }
}

function checkIsCommitted(): void {
  const changes = execFileSync('git', ['status', '--porcelain', '--', '.', '../cli', '../shared'], { cwd: CLIENT, encoding: 'utf8' });
  if (changes) throw new Error(`Commit these first, so the release matches the code:\n${changes}`);
}

function upload(bucket: string, name: string, type: string, path = join(DIST, name)): void {
  if (statSync(path).size > MAX_UPLOAD_BYTES) throw new Error(`${name} is over the 300 MB that cf can upload.`);
  run('cf', 'r2', 'objects', 'put', name, '--bucket-name', bucket, '--file', path, '--content-type', type);
}

async function release(): Promise<void> {
  const updates = setting('UPDATES_BUCKET');
  const downloads = setting('DOWNLOADS_BUCKET');
  setting('CLOUDFLARE_ACCOUNT_ID');
  setting('APPLE_KEYCHAIN_PROFILE');
  checkIsCommitted();
  await checkIsNew();

  run('bun', 'run', 'package', '-c.mac.forceCodeSigning=true');
  // Without Apple's approval, the app won't open on other people's Macs.
  run('xcrun', 'stapler', 'validate', APP);
  Object.values(LATEST).forEach((latest) => {
    if (!readFileSync(join(DIST, latest), 'utf8').includes(`version: ${version}\n`)) throw new Error(`${latest} is for another version.`);
  });

  // The website gives these to new buyers, so their names stay the same.
  upload(downloads, 'TownStorymaker-Studio.dmg', 'application/x-apple-diskimage', join(DIST, `${FILE}.dmg`));
  upload(downloads, 'TownStorymaker-Studio.exe', 'application/vnd.microsoft.portable-executable', join(DIST, `${FILE}.exe`));
  upload(updates, `${FILE}.zip`, 'application/zip');
  upload(updates, `${FILE}.zip.blockmap`, 'application/octet-stream');
  upload(updates, `${FILE}.exe`, 'application/vnd.microsoft.portable-executable');
  upload(updates, `${FILE}.exe.blockmap`, 'application/octet-stream');
  // Apps start updating as soon as these are up, so they go last.
  Object.values(LATEST).forEach((latest) => upload(updates, latest, 'text/yaml'));
  console.log(`\nVersion ${version} is out, for new buyers too.`);
}

await release();

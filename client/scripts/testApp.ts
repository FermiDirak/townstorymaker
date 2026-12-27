import { spawn, spawnSync } from 'node:child_process';
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

/**
 * Makes a video with a finished app, the way an agent does, without opening a window:
 *   bun scripts/testApp.ts <the app's executable> [folder to keep the results in]
 */
const [executable, resultsFolder] = process.argv.slice(2).map((path) => resolve(path));
const START_TIMEOUT_MS = 60_000;
const COMMAND_TIMEOUT_MS = 240_000;
const PEOPLE = ['baker', 'grandma', 'kid', 'mayor', 'teacher', 'teenager'];

const home = mkdtempSync(join(tmpdir(), 'tsm-'));
// Spaces and accents are common in people's names, so in their folders too.
const project = join(resultsFolder ?? home, 'José’s town');
const command = join(home, 'bin', process.platform === 'win32' ? 'tsmaker.cmd' : 'tsmaker');
const env = { ...process.env, TSMAKER_HOME: home };

const shot = `import { defineShot, street } from 'townstorymaker';
${PEOPLE.map((name) => `import { ${name} } from 'sharedAssets/examples/${name}';`).join('\n')}

export default defineShot(({ scene, camera, mood }) => {
  mood('day');
  const people = [${PEOPLE.join(', ')}].map((make, index) => make({ at: [(index % 3 - 1) * 0.9, 0, index < 3 ? 0.6 : -0.6] }));
  scene.add(street(), ...people);
  camera.place([0, 1.9, 8], [0, 1, 0]);
});
`;

function tsmaker(args: string, cwd = project): string {
  const started = Date.now();
  const { status, stdout, stderr, error } = spawnSync(`"${command}" ${args}`, {
    cwd, env, shell: true, encoding: 'utf8', timeout: COMMAND_TIMEOUT_MS,
  });
  console.log(`tsmaker ${args} (${((Date.now() - started) / 1000).toFixed(1)}s)\n${stdout}${stderr}`);
  if (status !== 0) throw new Error(`"tsmaker ${args}" failed. ${error?.message ?? ''}\n${stdout}${stderr}`);
  return stdout.trim();
}

async function test(): Promise<void> {
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (!existsSync(command)) {
    if (Date.now() > deadline) throw new Error("The app didn't start, or didn't add the tsmaker command.");
    await new Promise((done) => { setTimeout(done, 200); });
  }
  mkdirSync(resultsFolder ?? home, { recursive: true });
  tsmaker(`new "${project}"`, home);
  mkdirSync(join(project, 'shots'));
  writeFileSync(join(project, 'script.md'), '# Test\n\nIn this town, everyone is here.\n');
  writeFileSync(join(project, 'shots', 'everyone.ts'), shot);
  writeFileSync(join(project, 'episode.json'), JSON.stringify({
    version: 1, title: 'Test', shots: [{ id: 'everyone', says: 'In this town, everyone is here.' }],
  }));
  tsmaker('look everyone');
  tsmaker('voice');
  tsmaker('check');
  tsmaker('render');
  const video = readFileSync(join(project, 'renders', 'test.mp4'));
  ['avc1', 'mp4a'].forEach((track) => {
    if (!video.includes(track)) throw new Error(`The video has no ${track} track.`);
  });
  console.log(`The app works. It made a video of ${Math.round(statSync(join(project, 'renders', 'test.mp4')).size / 1000)} KB.`);
}

const app = spawn(executable, ['--background'], { env, stdio: 'inherit' });
try {
  await test();
} finally {
  app.kill();
}

import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync, mkdirSync, renameSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import type Project from '../../shared/Project';

const VOICE_FOLDER = join('.tsmaker', 'voice');
const MAC_COMMAND = 'say -f {input} -o {output} --data-format=LEI16@24000';

function quote(path: string): string {
  if (process.platform === 'win32') return `"${path}"`;
  return `'${path.replace(/'/g, "'\\''")}'`;
}

function run(command: string, folder: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, { cwd: folder, shell: true, stdio: ['ignore', 'ignore', 'pipe'] });
    let errors = '';
    child.stderr.on('data', (text: Buffer) => { errors += text.toString(); });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`The voice command failed (exit ${code}).\n${errors.trim().slice(-600)}`));
    });
  });
}

function voiceCommand(project: Project): string {
  const { command } = project.episode.voice;
  if (command) {
    if (command.includes('{input}') && command.includes('{output}')) return command;
    throw new Error('"voice.command" in episode.json must contain {input}, the text file to read, and {output}, the audio file to write.');
  }
  if (process.platform === 'darwin') return MAC_COMMAND;
  throw new Error('Set "voice" in episode.json: {"command": "..."} to run a text-to-speech command, or {"files": ["assets/voice.mp3"]} to use a recording.');
}

export default async function recordVoice(project: Project, onProgress: (line: string) => void): Promise<{ files: string[]; newCount: number }> {
  const command = voiceCommand(project);
  const { paragraphs } = project.script;
  mkdirSync(project.path(VOICE_FOLDER), { recursive: true });
  const files: string[] = [];
  let newCount = 0;
  for (const [index, text] of paragraphs.entries()) {
    const id = createHash('sha256').update(command).update('\0').update(text)
      .digest('hex')
      .slice(0, 16);
    const file = `.tsmaker/voice/${id}.wav`;
    files.push(file);
    if (!existsSync(project.path(file))) {
      onProgress(`Recording ${index + 1} of ${paragraphs.length}`);
      const input = project.path(VOICE_FOLDER, `${id}.txt`);
      const output = project.path(VOICE_FOLDER, `${id}.partial.wav`);
      writeFileSync(input, text);
      try {
        await run(command.replaceAll('{input}', quote(input)).replaceAll('{output}', quote(output)), project.folder);
        if (!existsSync(output) || statSync(output).size === 0) {
          throw new Error('The voice command finished without writing {output}.');
        }
        renameSync(output, project.path(file));
        newCount += 1;
      } finally {
        rmSync(input, { force: true });
        rmSync(output, { force: true });
      }
    }
  }
  return { files, newCount };
}

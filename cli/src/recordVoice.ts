import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync, mkdirSync, renameSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import type Project from '../../shared/Project';
import unrecordedParagraphs from '../../shared/unrecordedParagraphs';

const VOICE_FOLDER = join('.tsmaker', 'voice');
const MAC_COMMAND = 'say -f {input} -o {output} --data-format=LEI16@24000';

const WINDOWS_SCRIPT = `
Add-Type -AssemblyName System.Speech
$voice = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice.SetOutputToWaveFile($env:TSMAKER_OUTPUT)
$voice.Speak([IO.File]::ReadAllText($env:TSMAKER_INPUT))
$voice.Dispose()
`;
const WINDOWS_COMMAND = `powershell -NoProfile -EncodedCommand ${Buffer.from(WINDOWS_SCRIPT, 'utf16le').toString('base64')}`;

function quote(path: string): string {
  if (process.platform === 'win32') return `"${path}"`;
  return `'${path.replace(/'/g, "'\\''")}'`;
}

function run(command: string, folder: string, input: string, output: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command.replaceAll('{input}', quote(input)).replaceAll('{output}', quote(output)), {
      cwd: folder,
      shell: true,
      windowsHide: true,
      stdio: ['ignore', 'ignore', 'pipe'],
      env: { ...process.env, TSMAKER_INPUT: input, TSMAKER_OUTPUT: output },
    });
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
  if (process.platform === 'win32') return WINDOWS_COMMAND;
  throw new Error('Set "voice" in episode.json: {"command": "..."} to run a text-to-speech command, or {"files": ["assets/voice.mp3"]} to use a recording.');
}

export default async function recordVoice(project: Project, onProgress: (line: string) => void): Promise<{ files: (string | null)[]; newCount: number }> {
  const { script, episode } = project;
  const { paragraphs } = script;
  const isNeeded = unrecordedParagraphs(script, episode.shots);
  if (!isNeeded.includes(true)) return { files: paragraphs.map(() => null), newCount: 0 };
  const command = voiceCommand(project);
  mkdirSync(project.path(VOICE_FOLDER), { recursive: true });
  const files: (string | null)[] = [];
  let newCount = 0;
  for (const [index, text] of paragraphs.entries()) {
    if (!isNeeded[index]) {
      files.push(null);
      continue;
    }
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
        await run(command, project.folder, input, output);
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

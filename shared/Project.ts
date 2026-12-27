import { createHash } from 'node:crypto';
import {
  existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync,
} from 'node:fs';
import { basename, dirname, join } from 'node:path';
import Episode from './Episode';
import Script from './Script';
import { NO_VOICE, type Voice, type VoiceClip } from './Voice';
import errorMessage from './errorMessage';
import readText from './readText';

const MANIFEST = 'episode.json';
const VOICE_FILE = '.tsmaker/voice.json';

/** The hash shows when a recording was replaced, so its word times are out of date. */
interface SavedVoice {
  clips: Voice['clips'];
  lines?: (VoiceClip & { hash: string })[];
}

/** Windows treats `c:` and `C:` as the same drive, so the app and the command have to write it the same way. */
function sameDrive(folder: string): string {
  return folder.replace(/^[a-z]:/, (drive) => drive.toUpperCase());
}

export default class Project {
  private constructor(readonly folder: string, readonly episode: Episode) {}

  static containing(startFolder: string): Project {
    let folder = startFolder;
    while (!existsSync(join(folder, MANIFEST))) {
      const parent = dirname(folder);
      if (parent === folder) {
        throw new Error(`No ${MANIFEST} in ${startFolder} or any parent folder.\nRun "tsmaker new <folder>" to create a project.`);
      }
      folder = parent;
    }
    return Project.load(folder);
  }

  static at(folder: string): Project {
    if (!existsSync(join(folder, MANIFEST))) throw new Error(`No ${MANIFEST} in ${folder}.`);
    return Project.load(folder);
  }

  static create(folder: string, starterFiles: (title: string) => Record<string, string>): Project {
    if (existsSync(folder) && readdirSync(folder).length > 0) {
      throw new Error(`${folder} already exists and isn't empty.`);
    }
    const title = basename(folder)
      .split(/[-_\s]+/)
      .filter((word) => word !== '')
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(' ');
    mkdirSync(folder, { recursive: true });
    const files = { ...starterFiles(title), [MANIFEST]: Episode.starter(title) };
    Object.entries(files).forEach(([name, text]) => {
      mkdirSync(dirname(join(folder, name)), { recursive: true });
      writeFileSync(join(folder, name), text, { flag: 'wx' });
    });
    return Project.load(folder);
  }

  path(...parts: string[]): string {
    return join(this.folder, ...parts);
  }

  get renderPath(): string {
    const name = this.episode.title.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();
    return this.path('renders', `${name || 'video'}.mp4`);
  }

  get script(): Script {
    const path = this.path('script.md');
    if (!existsSync(path)) throw new Error(`No script.md in ${this.folder}.`);
    return Script.parse(readText(path));
  }

  get voice(): Voice {
    const path = this.path(VOICE_FILE);
    if (!existsSync(path)) return NO_VOICE;
    const voice = JSON.parse(readFileSync(path, 'utf8')) as SavedVoice;
    return {
      clips: voice.clips.map((clip) => (clip && existsSync(this.path(clip.file)) ? clip : null)),
      lines: (voice.lines ?? [])
        .filter(({ file, hash }) => existsSync(this.path(file)) && this.hash(file) === hash)
        .map(({ text, file, words }) => ({ text, file, words })),
    };
  }

  saveVoice({ clips, lines }: Voice): void {
    const voice: SavedVoice = { clips, lines: lines.map((line) => ({ ...line, hash: this.hash(line.file) })) };
    mkdirSync(dirname(this.path(VOICE_FILE)), { recursive: true });
    writeFileSync(this.path(VOICE_FILE), `${JSON.stringify(voice, null, 2)}\n`);
  }

  private hash(file: string): string {
    return createHash('sha256').update(readFileSync(this.path(file))).digest('hex').slice(0, 16);
  }

  private static load(folder: string): Project {
    const path = join(folder, MANIFEST);
    try {
      return new Project(sameDrive(folder), Episode.parse(readText(path)));
    } catch (error) {
      throw new Error(`Can't read ${path}: ${errorMessage(error)}`);
    }
  }
}

import { splitWords } from './Script';

const FORMAT_VERSION = 1;

/** One person's words. "voice" is its recording, a file in the project. */
export interface SpokenLine {
  says: string;
  voice?: string;
}

export interface Shot {
  id: string;
  says?: string;
  lines?: SpokenLine[];
  hold?: number;
}

/** One of the project's own files, looped from one shot to another. */
export interface MusicCue {
  file: string;
  from: string;
  to: string;
  volume?: number;
}

/** A song from Your music. It plays until the next song starts. */
export interface SongCue {
  song: string;
  from: string;
  to?: string;
  volume?: number;
}

export interface VoiceSettings {
  command?: string;
  files?: string[];
}

interface EpisodeFields {
  title: string;
  shots: Shot[];
  music: MusicCue[];
  songs: SongCue[];
  voice: VoiceSettings;
}

type JSONObject = Record<string, unknown>;

function isObject(value: unknown): value is JSONObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isMissingOr(type: 'string' | 'number', value: unknown): boolean {
  return value === undefined || typeof value === type;
}

function parseLine(value: unknown, shotId: string): SpokenLine {
  if (!isObject(value) || typeof value.says !== 'string') {
    throw new Error(`Shot "${shotId}" has "lines" that aren't all like { "says": "...", "voice": "voice/file.mp3" }.`);
  }
  const { says, voice } = value;
  if (!isMissingOr('string', voice)) throw new Error(`Shot "${shotId}" has a "voice" that isn't a file name.`);
  if (splitWords(says).length === 0) throw new Error(`Shot "${shotId}" has a line without any words.`);
  return { says, voice } as SpokenLine;
}

function parseShot(value: unknown, index: number): Shot {
  const position = `Shot ${index + 1}`;
  if (!isObject(value)) throw new Error(`${position} must be an object.`);
  const {
    id, says, lines, voice, hold,
  } = value;
  if (typeof id !== 'string' || !/^[\w-]+$/.test(id)) {
    throw new Error(`${position} needs an "id" made of letters, numbers and dashes.`);
  }
  if (!isMissingOr('string', says)) throw new Error(`Shot "${id}" has a "says" that isn't text.`);
  if (!isMissingOr('number', hold) || (hold as number) < 0) {
    throw new Error(`Shot "${id}" has a "hold" that isn't a number of seconds.`);
  }
  if (lines !== undefined) {
    if (!Array.isArray(lines) || lines.length === 0) throw new Error(`Shot "${id}" needs at least one line in its "lines".`);
    if (says !== undefined || voice !== undefined) {
      throw new Error(`Shot "${id}" has "lines", so put its "says" and "voice" inside them.`);
    }
    const spokenLines = lines.map((line) => parseLine(line, id));
    return {
      id, says: spokenLines.map((line) => line.says).join(' '), lines: spokenLines, hold: hold as number | undefined,
    };
  }
  if (voice !== undefined) {
    if (says === undefined) throw new Error(`Shot "${id}" has a "voice", so it needs "says" with the words.`);
    return {
      id, says: says as string, lines: [parseLine({ says, voice }, id)], hold: hold as number | undefined,
    };
  }
  if (says === undefined && !hold) {
    throw new Error(`Shot "${id}" has no "says", so it needs a "hold" in seconds.`);
  }
  return { id, says: says as string | undefined, hold: hold as number | undefined };
}

function parseMusicCue(value: unknown, index: number, shotIds: string[]): MusicCue {
  const position = `Music ${index + 1}`;
  if (!isObject(value)) throw new Error(`${position} must be an object.`);
  const {
    file, from, to, volume,
  } = value;
  if (typeof file !== 'string') throw new Error(`${position} needs a "song" or a "file".`);
  [from, to].forEach((id) => {
    if (typeof id !== 'string' || !shotIds.includes(id)) {
      throw new Error(`${position} needs "from" and "to" to be shot IDs.`);
    }
  });
  if (!isMissingOr('number', volume)) throw new Error(`${position} has a "volume" that isn't a number.`);
  return {
    file, from, to, volume,
  } as MusicCue;
}

function parseSongCue(value: unknown, index: number, shotIds: string[]): SongCue {
  const position = `Music ${index + 1}`;
  const {
    song, file, from, to, volume,
  } = value as JSONObject;
  if (typeof song !== 'string') throw new Error(`${position} has a "song" that isn't a file name.`);
  if (file !== undefined) throw new Error(`${position} has both a "song" and a "file". Use one.`);
  if (typeof from !== 'string' || !shotIds.includes(from)) throw new Error(`${position} needs "from" to be a shot ID.`);
  if (to !== undefined && (typeof to !== 'string' || !shotIds.includes(to))) {
    throw new Error(`${position} has a "to" that isn't a shot ID.`);
  }
  if (to !== undefined && shotIds.indexOf(to) < shotIds.indexOf(from)) {
    throw new Error(`${position} ends before it starts.`);
  }
  if (!isMissingOr('number', volume)) throw new Error(`${position} has a "volume" that isn't a number.`);
  return {
    song, from, to, volume,
  } as SongCue;
}

function parseMusic(music: unknown[], shotIds: string[]): Pick<EpisodeFields, 'music' | 'songs'> {
  const loops: MusicCue[] = [];
  const songs: SongCue[] = [];
  music.forEach((cue, index) => {
    if (isObject(cue) && cue.song !== undefined) songs.push(parseSongCue(cue, index, shotIds));
    else loops.push(parseMusicCue(cue, index, shotIds));
  });
  const starts = songs.map(({ from }) => from);
  const sharedStart = starts.find((from, index) => starts.indexOf(from) !== index);
  if (sharedStart !== undefined) throw new Error(`Two songs start at the shot "${sharedStart}".`);
  return { music: loops, songs };
}

function parseVoice(value: unknown): VoiceSettings {
  if (value === undefined) return {};
  if (!isObject(value)) throw new Error('"voice" must be an object.');
  const { command, files } = value;
  if (!isMissingOr('string', command)) throw new Error('"voice.command" must be text.');
  const isFileList = Array.isArray(files) && files.every((file) => typeof file === 'string');
  if (files !== undefined && !isFileList) throw new Error('"voice.files" must be a list of files.');
  return { command, files } as VoiceSettings;
}

export default class Episode implements EpisodeFields {
  readonly title: string;

  readonly shots: Shot[];

  readonly music: MusicCue[];

  readonly songs: SongCue[];

  readonly voice: VoiceSettings;

  private constructor({
    title, shots, music, songs, voice,
  }: EpisodeFields) {
    this.title = title;
    this.shots = shots;
    this.music = music;
    this.songs = songs;
    this.voice = voice;
  }

  static starter(title: string): string {
    return `${JSON.stringify({ version: FORMAT_VERSION, title, shots: [] }, null, 2)}\n`;
  }

  static parse(text: string): Episode {
    const manifest: unknown = JSON.parse(text);
    if (!isObject(manifest)) throw new Error('It must contain a JSON object.');
    const {
      version, title, shots, music = [], voice,
    } = manifest;
    if (typeof version !== 'number') {
      throw new Error(`It needs a "version". The current one is ${FORMAT_VERSION}.`);
    }
    if (version > FORMAT_VERSION) {
      throw new Error('It was made with a newer TownStorymaker Studio. Please update the app.');
    }
    if (typeof title !== 'string') throw new Error('It needs a "title".');
    if (!Array.isArray(shots)) throw new Error('It needs a list of "shots".');
    if (!Array.isArray(music)) throw new Error('"music" must be a list.');
    const parsedShots = shots.map(parseShot);
    const ids = parsedShots.map(({ id }) => id);
    const repeatedId = ids.find((id, index) => ids.indexOf(id) !== index);
    if (repeatedId !== undefined) throw new Error(`Two shots have the ID "${repeatedId}".`);
    return new Episode({
      title,
      shots: parsedShots,
      ...parseMusic(music, ids),
      voice: parseVoice(voice),
    });
  }

  findShot(numberOrId: string): Shot {
    const shot = this.shots.find(({ id }) => id === numberOrId)
      ?? this.shots[Number(numberOrId) - 1];
    if (shot) return shot;
    if (this.shots.length === 0) {
      throw new Error('This episode has no shots yet. Add them to episode.json.');
    }
    const available = this.shots.map(({ id }, index) => `${index + 1} ${id}`).join(', ');
    throw new Error(`No shot "${numberOrId}". Available: ${available}`);
  }
}

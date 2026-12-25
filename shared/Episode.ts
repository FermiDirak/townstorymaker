const FORMAT_VERSION = 1;

export interface Shot {
  id: string;
  says?: string;
  hold?: number;
}

export interface MusicCue {
  file: string;
  from: string;
  to: string;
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
  voice: VoiceSettings;
}

type JSONObject = Record<string, unknown>;

function isObject(value: unknown): value is JSONObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isMissingOr(type: 'string' | 'number', value: unknown): boolean {
  return value === undefined || typeof value === type;
}

function parseShot(value: unknown, index: number): Shot {
  const position = `Shot ${index + 1}`;
  if (!isObject(value)) throw new Error(`${position} must be an object.`);
  const { id, says, hold } = value;
  if (typeof id !== 'string' || !/^[\w-]+$/.test(id)) {
    throw new Error(`${position} needs an "id" made of letters, numbers and dashes.`);
  }
  if (!isMissingOr('string', says)) throw new Error(`Shot "${id}" has a "says" that isn't text.`);
  if (!isMissingOr('number', hold) || (hold as number) < 0) {
    throw new Error(`Shot "${id}" has a "hold" that isn't a number of seconds.`);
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
  if (typeof file !== 'string') throw new Error(`${position} needs a "file".`);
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

  readonly voice: VoiceSettings;

  private constructor({
    title, shots, music, voice,
  }: EpisodeFields) {
    this.title = title;
    this.shots = shots;
    this.music = music;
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
      music: music.map((cue, index) => parseMusicCue(cue, index, ids)),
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

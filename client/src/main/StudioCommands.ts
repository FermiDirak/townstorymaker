import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import Project from '../../../shared/Project';
import type { AppRequest } from '../../../shared/protocol';
import type { RequestHandler } from './CommandServer';
import MusicLibrary from './MusicLibrary';
import type ProjectAssets from './ProjectAssets';
import type RenderWorker from './RenderWorker';
import type Viewer from './Viewer';
import loadSnapshot from './loadSnapshot';

type RequestFor<T extends AppRequest['command']> = Extract<AppRequest, { command: T }>;

function success(...lines: string[]) {
  return { lines, isSuccess: true };
}

export default class StudioCommands {
  constructor(
    private readonly viewer: Viewer,
    private readonly worker: RenderWorker,
    private readonly assets: ProjectAssets,
  ) {}

  readonly handle: RequestHandler = async (request, onProgress) => {
    if ('folder' in request && request.folder === this.viewer.folder) this.viewer.agentWork.commandRan();
    switch (request.command) {
      case 'open':
        await this.viewer.open(request.folder);
        await this.viewer.settle();
        return success(`Opened ${request.folder} in TownStorymaker Studio.`);
      case 'go':
        await this.viewer.open(request.folder);
        await this.viewer.go(request.shotId);
        return success(`The app is showing ${request.shotId}.`);
      case 'play':
        if (Project.at(request.folder).episode.shots.length === 0) throw new Error('There are no shots to play yet.');
        await this.viewer.open(request.folder);
        await this.viewer.play();
        return success('The app is playing the video from the start.');
      case 'show':
        await this.viewer.open(request.folder);
        await this.viewer.showPage(request.page);
        return success(`The app is showing ${request.page}.`);
      case 'where':
        return this.where(request);
      case 'look':
        return this.look(request);
      case 'align':
        return this.align(request);
      case 'music': {
        const { fileNames } = new MusicLibrary();
        return success(...(fileNames.length > 0
          ? fileNames
          : ['Your music is empty. The user can add songs in the app, in the Music tab.']));
      }
      case 'check': {
        const snapshot = await loadSnapshot(request.folder, this.assets);
        const { lines, isSuccess } = await this.worker.run<'check'>(snapshot, { type: 'check' });
        return { lines, isSuccess };
      }
      case 'render': {
        const snapshot = await loadSnapshot(request.folder, this.assets);
        const { path, seconds, isVoiced } = await this.worker.render(snapshot, request.outputPath, (percent) => onProgress(`Rendering ${percent}%`));
        const note = isVoiced ? [] : ["It isn't fully voiced yet. Run \"tsmaker voice\" to add the narration."];
        return success(path, `${seconds.toFixed(1)} seconds, 1080 x 1920, 30 fps.`, ...note);
      }
      default:
        throw new Error("The app doesn't know this command. Update TownStorymaker Studio.");
    }
  };

  private where({ folder }: RequestFor<'where'>) {
    const { isOpen, position, folder: openFolder } = this.viewer;
    if (!isOpen || !openFolder) return success("The app isn't showing a project. Run \"tsmaker open\".");
    if (openFolder !== folder) return success(`The app is showing another project: ${openFolder}`);
    if (!position?.shotId) return success('The app has this project open, but it has no shots yet.');
    const {
      shotNumber, shotId, seconds, word,
    } = position;
    return success(`Shot ${shotNumber}, ${shotId}, at ${seconds.toFixed(1)}s${word ? `, on "${word}"` : ''}`);
  }

  private async look({ folder, ...options }: RequestFor<'look'>) {
    const { shotId, at, isStrip } = options;
    const snapshot = await loadSnapshot(folder, this.assets);
    const { png, warnings } = await this.worker.run<'look'>(snapshot, {
      type: 'look', shotId, at, isStrip,
    });
    const looksFolder = join(folder, '.tsmaker', 'looks');
    const suffix = isStrip ? '-strip' : at && `-at-${at.replace(/[^\w]+/g, '-')}`;
    const path = join(looksFolder, `${shotId ?? 'all-shots'}${suffix || ''}.png`);
    mkdirSync(looksFolder, { recursive: true });
    writeFileSync(path, png);
    return success(path, ...warnings);
  }

  private async align({ folder, files }: RequestFor<'align'>) {
    const snapshot = await loadSnapshot(folder, this.assets);
    const { voice } = await this.worker.run<'align'>(snapshot, { type: 'align', files });
    Project.at(folder).saveVoice(voice);
    return success('The voice is ready. Shots now follow its timing.');
  }
}

import { readFileSync } from 'node:fs';
import Project from '../../../shared/Project';
import type { ProjectSnapshot } from '../bridge/bridge';
import MusicLibrary from './MusicLibrary';
import type ProjectAssets from './ProjectAssets';
import compileCode from './compileCode';

export default async function loadSnapshot(folder: string, assets: ProjectAssets): Promise<ProjectSnapshot> {
  const project = Project.at(folder);
  const { script, voice, episode } = project;
  // A new project has no story and no shots, which is fine.
  if (script.words.length === 0 && episode.shots.length > 0) throw new Error('script.md has no story yet.');
  const compiled = await Promise.all(episode.shots.map(async ({ id }) => (
    [id, await compileCode(folder, `shots/${id}.ts`)] as const
  )));
  return {
    folder,
    assetURL: assets.urlFor(folder),
    episodeText: readFileSync(project.path('episode.json'), 'utf8'),
    scriptText: readFileSync(project.path('script.md'), 'utf8'),
    voice,
    songs: new MusicLibrary().songs(assets),
    shots: Object.fromEntries(compiled),
  };
}

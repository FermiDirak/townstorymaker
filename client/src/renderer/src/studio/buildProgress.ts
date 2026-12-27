import type { BuildProgress } from '../../../../../shared/describeBuild';
import type { AssetLibrary } from '../../../bridge/bridge';
import readableName from '../assets/readableName';
import type EpisodeStage from '../episode/EpisodeStage';

/** How far the agent has got, going by the files in the project. */
export default function buildProgress(stage: EpisodeStage, library: AssetLibrary): BuildProgress {
  const { shots } = stage.episode;
  const files = library.files.filter(({ isExample }) => !isExample);
  const characters = files
    .filter(({ compiled }) => /\bcharacter\)?\(/.test(compiled?.code ?? ''))
    .sort((first, second) => second.modifiedAt - first.modifiedAt)
    .map(({ path }) => readableName(path.replace(/^.*\//, '').replace(/\.ts$/, '')));
  return {
    hasScript: stage.script.words.length > 0,
    isVoiced: stage.timeline.isFullyVoiced,
    hasAssets: files.length > 0,
    characters,
    shotCount: shots.length,
    builtCount: shots.filter(({ id }) => !stage.isMissing(id)).length,
  };
}

import type { CompiledCode } from '../../../bridge/bridge';
import type EpisodeStage from '../episode/EpisodeStage';
import type { Asset } from './AssetGallery';

function isUsedBy({ code, sourceMap }: CompiledCode, {
  assetId, path, name, isExample,
}: Asset): boolean {
  if (code === null || sourceMap === null) return false;
  if (!path.endsWith('.ts')) return code.includes(path);
  const { sources } = JSON.parse(sourceMap) as { sources: string[] };
  const isImported = sources.some((source) => (isExample ? source.endsWith(`/${path}`) : source === `../${path}`));
  if (!isImported) return false;
  const [, exportName = 'default'] = assetId.split('#');
  return exportName === 'default' || new RegExp(`\\b(function|var|let|const|class)\\*? ${name}\\d*\\b`).test(code);
}

export default function shotsUsing({ episode, snapshot }: EpisodeStage, asset: Asset): string[] {
  return episode.shots
    .map(({ id }) => id)
    .filter((shotId) => isUsedBy(snapshot.shots[shotId], asset));
}

import { useEffect, useState, useSyncExternalStore } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { AssetLibrary } from '../../../bridge/bridge';
import type AssetGallery from '../assets/AssetGallery';
import { AssetKind } from '../assets/AssetGallery';
import { Text, size, space } from '../design-system';
import type EpisodeStage from '../episode/EpisodeStage';
import { AssetCard } from './AssetCard';
import { AssetDetails } from './AssetDetails';
import { Message } from './Message';
import { TabBar } from './TabBar';

type Filter = AssetKind | 'all';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: AssetKind.Character, label: 'Characters' },
  { id: AssetKind.Object, label: 'Objects' },
  { id: AssetKind.Sound, label: 'Sounds' },
];

interface AssetsPageProps {
  folder: string;
  library: AssetLibrary;
  gallery: AssetGallery;
  stage: EpisodeStage | null;
  onShowShot: (shotId: string) => void;
}

export function AssetsPage({
  folder, library, gallery, stage, onShowShot,
}: AssetsPageProps) {
  const { assets, isLoading } = useSyncExternalStore(gallery.subscribe, gallery.getState);
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const shown = assets.filter(({ kind }) => filter === 'all' || kind === filter);
  const selected = shown.find(({ assetId }) => assetId === selectedId) ?? shown[0];

  useEffect(() => { void gallery.load(library); }, [gallery, library]);

  if (library.files.length === 0) {
    return (
      <Message title="No assets yet" detail="Your agent adds characters, objects and sounds to the assets folder as it builds the video. They’ll show up here." />
    );
  }
  return (
    <View style={styles.page}>
      <View style={styles.browser}>
        <View style={styles.filters}>
          <TabBar tabs={FILTERS} selectedId={filter} onSelect={setFilter} />
        </View>
        <ScrollView contentContainerStyle={styles.grid}>
          {shown.map((asset) => (
            <AssetCard
              key={asset.assetId}
              asset={asset}
              isSelected={asset === selected}
              onPress={() => setSelectedId(asset.assetId)}
            />
          ))}
          {shown.length === 0 && (
            <Text color="subtle" style={styles.empty}>{isLoading ? 'Loading…' : 'None in this project'}</Text>
          )}
        </ScrollView>
      </View>
      {selected && (
        <AssetDetails
          folder={folder}
          asset={selected}
          gallery={gallery}
          stage={stage}
          onShowShot={onShowShot}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, minHeight: 0, flexDirection: 'row' },
  browser: { flex: 1, minWidth: 0 },
  filters: {
    height: size.panelHeader + space.sm, justifyContent: 'center', paddingHorizontal: space.md,
  },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: space.lg, padding: space.lg, paddingTop: space.sm,
  },
  empty: { padding: space.xs },
});

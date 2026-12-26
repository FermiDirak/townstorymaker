import type { ReactNode } from 'react';
import {
  Pressable, ScrollView, StyleSheet, View,
} from 'react-native';
import type AssetGallery from '../assets/AssetGallery';
import { AssetKind, type Asset } from '../assets/AssetGallery';
import shotsUsing from '../assets/shotsUsing';
import {
  PanelHeader, Text, TextVariant, colors, radius, space, useHover,
} from '../design-system';
import type EpisodeStage from '../episode/EpisodeStage';
import { AssetPreview } from './AssetPreview';
import { CopyBox } from './CopyBox';
import { SoundPlayer } from './SoundPlayer';
import { changeAssetPrompt, exampleAssetPrompt } from './prompts';

interface AssetDetailsProps {
  folder: string;
  asset: Asset;
  gallery: AssetGallery;
  stage: EpisodeStage | null;
  onShowShot: (shotId: string) => void;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant={TextVariant.Caption} color="subtle">{title}</Text>
      {children}
    </View>
  );
}

function ShotLink({ shotId, onPress }: { shotId: string; onPress: () => void }) {
  const { isHovered, hoverHandlers } = useHover();
  return (
    <Pressable
      role="button"
      aria-label={`Show ${shotId} in the Editor`}
      onPress={onPress}
      {...hoverHandlers}
      style={[styles.shotLink, isHovered && styles.hoveredShotLink]}
    >
      <Text variant={TextVariant.Mono} color={isHovered ? 'strong' : 'muted'}>{shotId}</Text>
    </Pressable>
  );
}

function AssetViewer({ asset, gallery }: Pick<AssetDetailsProps, 'asset' | 'gallery'>) {
  if (asset.error) {
    return <Text variant={TextVariant.Mono} color="danger" selectable style={styles.note}>{asset.error}</Text>;
  }
  if (asset.kind === AssetKind.Sound) {
    return <View style={styles.note}><SoundPlayer url={gallery.urlFor(asset.path)} /></View>;
  }
  return <AssetPreview gallery={gallery} asset={asset} />;
}

export function AssetDetails({
  folder, asset, gallery, stage, onShowShot,
}: AssetDetailsProps) {
  const shotIds = stage ? shotsUsing(stage, asset) : [];
  const isMusic = stage?.episode.music.some(({ file }) => file === asset.path) ?? false;
  return (
    <View style={styles.details}>
      <PanelHeader title={asset.title} detail={asset.path} />
      <ScrollView contentContainerStyle={styles.content}>
        <AssetViewer asset={asset} gallery={gallery} />
        <Section title="Used in">
          <View style={styles.uses}>
            {isMusic && <Text color="muted">The video’s music</Text>}
            {shotIds.map((shotId) => (
              <ShotLink key={shotId} shotId={shotId} onPress={() => onShowShot(shotId)} />
            ))}
            {!isMusic && shotIds.length === 0 && <Text color="muted">Nothing yet</Text>}
          </View>
        </Section>
        <Section title={`To ${asset.isExample ? 'use' : 'change'} it, paste this into your agent`}>
          <CopyBox text={(asset.isExample ? exampleAssetPrompt : changeAssetPrompt)(folder, asset.name, asset.path)} />
        </Section>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  details: {
    width: 400, borderLeftWidth: 1, borderLeftColor: colors.border, backgroundColor: colors.sidebar,
  },
  content: { gap: space.lg, paddingBottom: space.lg },
  note: { paddingHorizontal: space.md, paddingTop: space.md },
  section: { gap: space.sm, paddingHorizontal: space.md },
  uses: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  shotLink: {
    paddingHorizontal: space.sm, paddingVertical: 3, borderRadius: radius.small, backgroundColor: colors.card,
  },
  hoveredShotLink: { backgroundColor: colors.secondary },
});

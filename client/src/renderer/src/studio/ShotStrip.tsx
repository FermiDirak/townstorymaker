import {
  memo, useEffect, useRef, type ComponentRef,
} from 'react';
import {
  ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, View,
} from 'react-native';
import type { TimelineShot } from '../../../../../shared/Timeline';
import {
  Icon, IconName, Text, TextVariant, colors, radius, space, useHover,
} from '../design-system';
import type EpisodePlayer from '../episode/EpisodePlayer';
import { ShotStatus, type PlayerState, type ShotPreview } from '../episode/EpisodePlayer';
import DragScroller from './DragScroller';
import useScrollIntoView from './useScrollIntoView';

interface ShotCardProps {
  shot: TimelineShot;
  shotNumber: number;
  preview: ShotPreview;
  isCurrent: boolean;
  player: EpisodePlayer;
}

function ShotCardContent({ shot, preview }: Pick<ShotCardProps, 'shot' | 'preview'>) {
  switch (preview.status) {
    case ShotStatus.Ready:
      return <Image source={{ uri: preview.thumbnailURL! }} style={styles.picture} />;
    case ShotStatus.Loading:
      return (
        <View style={styles.message}>
          <ActivityIndicator size="small" color={colors.accent} />
        </View>
      );
    case ShotStatus.Broken:
      return (
        <View style={styles.message}>
          <Icon name={IconName.Warning} color="danger" size={18} />
          <Text variant={TextVariant.Caption} color="danger">Error</Text>
        </View>
      );
    case ShotStatus.Waiting:
      return (
        <Text variant={TextVariant.Caption} color="muted" numberOfLines={7} style={styles.waitingLine}>
          {shot.words.map(({ text }) => text).join(' ') || '(silent)'}
        </Text>
      );
  }
}

const ShotCard = memo(({
  shot, shotNumber, preview, isCurrent, player,
}: ShotCardProps) => {
  const { isHovered, hoverHandlers } = useHover();
  const ref = useScrollIntoView(isCurrent);
  return (
    <Pressable
      ref={ref}
      role="button"
      aria-label={`Shot ${shotNumber}, ${shot.shotId}`}
      onPress={() => player.go(shot.shotId)}
      {...hoverHandlers}
      style={styles.card}
    >
      <View
        style={[
          styles.thumbnail,
          preview.status === ShotStatus.Ready && styles.readyThumbnail,
          isHovered && styles.hoveredThumbnail,
          isCurrent && styles.currentThumbnail,
        ]}
      >
        <ShotCardContent shot={shot} preview={preview} />
      </View>
      <View style={styles.label}>
        <Text variant={TextVariant.Number} color={isCurrent ? 'strong' : 'muted'}>{shotNumber}</Text>
        <Text variant={TextVariant.Number} color="subtle">{`${(shot.end - shot.start).toFixed(1)}s`}</Text>
      </View>
    </Pressable>
  );
});

interface ShotStripProps {
  player: EpisodePlayer;
  state: PlayerState;
  shots: TimelineShot[];
}

export function ShotStrip({ player, state, shots }: ShotStripProps) {
  const scrollView = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    const element = scrollView.current?.getScrollableNode() as unknown as HTMLElement;
    const scroller = new DragScroller(element);
    return () => scroller.dispose();
  }, []);

  return (
    <View style={styles.strip}>
      <ScrollView
        ref={scrollView}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cards}
      >
        {shots.map((shot, index) => (
          <ShotCard
            key={shot.shotId}
            shot={shot}
            shotNumber={index + 1}
            preview={state.previews[shot.shotId]}
            isCurrent={index === state.shotIndex}
            player={player}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const THUMBNAIL_WIDTH = 72;

const styles = StyleSheet.create({
  strip: { borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.well },
  cards: { gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md },
  card: { width: THUMBNAIL_WIDTH, gap: space.xs },
  thumbnail: {
    width: THUMBNAIL_WIDTH,
    aspectRatio: 9 / 16,
    overflow: 'hidden',
    borderRadius: radius.medium,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.card,
  },
  picture: { width: '100%', height: '100%' },
  readyThumbnail: { backgroundColor: 'transparent' },
  hoveredThumbnail: { borderColor: colors.secondaryHover },
  currentThumbnail: { borderColor: colors.prominent },
  message: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xs,
  },
  waitingLine: { padding: space.sm },
  label: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 2 },
});

import {
  useEffect, useRef, useState, type ComponentRef,
} from 'react';
import {
  StyleSheet, View, type LayoutChangeEvent,
} from 'react-native';
import {
  IconButton, IconName, PanelHeader, Text, TextVariant, colors, space,
} from '../design-system';
import type EpisodePlayer from '../episode/EpisodePlayer';
import { ShotStatus, type PlayerState } from '../episode/EpisodePlayer';
import type EpisodeStage from '../episode/EpisodeStage';
import { AppButtons } from './AppButtons';
import { Message } from './Message';
import { Scrubber } from './Scrubber';
import { formatTime } from './formatTime';

interface PreviewPanelProps {
  player: EpisodePlayer;
  state: PlayerState;
  stage: EpisodeStage;
}

const MAX_WIDTH = 1080;

export function PreviewPanel({ player, state, stage }: PreviewPanelProps) {
  const screen = useRef<ComponentRef<typeof View>>(null);
  const [isShowingAppButtons, setIsShowingAppButtons] = useState(false);
  const {
    shotIndex, seconds, isPlaying, previews,
  } = state;
  const { shots } = stage.timeline;
  const shot = shots[shotIndex];
  const preview = shot && previews[shot.shotId];

  useEffect(() => {
    const { canvas } = player.screen;
    Object.assign(canvas.style, { width: '100%', height: '100%', display: 'block' });
    (screen.current as unknown as HTMLElement).prepend(canvas);
  }, [player]);

  const resize = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    const width = Math.min(MAX_WIDTH, layout.width * window.devicePixelRatio);
    player.resizeScreen(width, (width * layout.height) / layout.width);
  };

  return (
    <View style={styles.panel}>
      <PanelHeader
        title={shot?.shotId ?? 'Preview'}
        detail={shot && `Shot ${shotIndex + 1} of ${shots.length}`}
      >
        <IconButton
          icon={IconName.SafeArea}
          label="Show where apps put their buttons"
          isActive={isShowingAppButtons}
          onPress={() => setIsShowingAppButtons(!isShowingAppButtons)}
        />
      </PanelHeader>
      <View style={styles.well}>
        <View ref={screen} style={styles.frame} onLayout={resize}>
          {isShowingAppButtons && <AppButtons />}
          {!shot && (
            <View style={styles.cover}>
              <Message title="No shots yet" detail="Ask your agent to make this video. Shots show up here as they're built." />
            </View>
          )}
          {preview?.status === ShotStatus.Waiting && (
            <View style={styles.cover}>
              <Message title="Not built yet" detail={`Waiting for shots/${shot.shotId}.ts`} />
            </View>
          )}
          {preview?.status === ShotStatus.Broken && (
            <View style={styles.cover}>
              <Message title="This shot has an error" detail={preview.error ?? ''} isError />
            </View>
          )}
        </View>
      </View>
      <Scrubber shots={shots} seconds={seconds} onSeek={(time) => player.seek(time)} />
      <View style={styles.transport}>
        <Text variant={TextVariant.Mono} color="strong" style={styles.time}>{formatTime(seconds)}</Text>
        <View style={styles.controls}>
          <IconButton icon={IconName.Previous} label="Previous shot" onPress={() => player.step(-1)} />
          <IconButton
            icon={isPlaying ? IconName.Pause : IconName.Play}
            label={isPlaying ? 'Pause' : 'Play'}
            isProminent
            onPress={() => player.toggle()}
          />
          <IconButton icon={IconName.Next} label="Next shot" onPress={() => player.step(1)} />
        </View>
        <Text variant={TextVariant.Mono} color="subtle" style={[styles.time, styles.total]}>
          {formatTime(stage.timeline.duration)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, minWidth: 0, backgroundColor: colors.well },
  well: {
    flex: 1, minHeight: 0, alignItems: 'center', paddingTop: space.lg, paddingBottom: space.md,
  },
  frame: { height: '100%', aspectRatio: 9 / 16, overflow: 'hidden' },
  cover: { ...StyleSheet.absoluteFill },
  transport: {
    height: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg,
  },
  controls: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm,
  },
  time: { width: 40 },
  total: { textAlign: 'right' },
});

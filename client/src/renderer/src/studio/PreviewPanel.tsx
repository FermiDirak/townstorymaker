import {
  useEffect, useRef, useState, type ComponentRef, type ReactNode,
} from 'react';
import {
  StyleSheet, View, type LayoutChangeEvent,
} from 'react-native';
import { PreviewAction } from '../../../bridge/bridge';
import {
  Button, IconButton, IconName, PanelHeader, Text, TextVariant, colors, radius, space,
} from '../design-system';
import type EpisodePlayer from '../episode/EpisodePlayer';
import { ShotStatus, type PlayerState } from '../episode/EpisodePlayer';
import type EpisodeStage from '../episode/EpisodeStage';
import studioBridge from '../studioBridge';
import { Message } from './Message';
import { Scrubber } from './Scrubber';
import { TikTokOverlay } from './TikTokOverlay';
import { formatTime } from './formatTime';

interface PreviewPanelProps {
  player: EpisodePlayer;
  state: PlayerState;
  stage: EpisodeStage;
  /** Shown on the right of the header. */
  tips: ReactNode;
  buildStep: string | null;
  onShowInstructions: () => void;
}

const MAX_WIDTH = 1080;

export function PreviewPanel({
  player, state, stage, tips, buildStep, onShowInstructions,
}: PreviewPanelProps) {
  const screen = useRef<ComponentRef<typeof View>>(null);
  const [isShowingTikTok, setIsShowingTikTok] = useState(false);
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

  const isScreenshotReady = preview?.status === ShotStatus.Ready;

  useEffect(() => {
    const showMenu = async (event: MouseEvent) => {
      event.preventDefault();
      // The video may keep playing while the menu is open.
      const time = player.currentTime;
      const action = await studioBridge.viewer.showPreviewMenu({ isScreenshotReady, isShowingTikTok });
      if (action === PreviewAction.ToggleTikTok) setIsShowingTikTok(!isShowingTikTok);
      if (action === PreviewAction.SaveScreenshot) {
        studioBridge.viewer.saveScreenshot(await player.takeScreenshot(time));
      }
    };
    const element = screen.current as unknown as HTMLElement;
    element.addEventListener('contextmenu', showMenu);
    return () => element.removeEventListener('contextmenu', showMenu);
  }, [player, isScreenshotReady, isShowingTikTok]);

  const resize = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    const width = Math.min(MAX_WIDTH, layout.width * window.devicePixelRatio);
    player.resizeScreen(width, (width * layout.height) / layout.width);
  };

  return (
    <View style={styles.panel}>
      <PanelHeader title={shot ? `Shot ${shotIndex + 1} of ${shots.length}` : 'Preview'}>{tips}</PanelHeader>
      <View style={styles.well}>
        <View ref={screen} style={styles.frame} onLayout={resize}>
          {isShowingTikTok && <TikTokOverlay />}
          {!shot && (
            <View style={styles.cover}>
              <Message title="Your video plays here" detail="Instructions shows you how to make it.">
                <Button label="Open Instructions" isPrimary onPress={onShowInstructions} />
              </Message>
            </View>
          )}
          {preview?.status === ShotStatus.Waiting && (
            <View style={styles.cover}>
              <Message title={buildStep ?? 'Not built yet'} detail="This shot plays here once your agent has built it." />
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
        <View style={styles.side}>
          <Text variant={TextVariant.Number} color="strong">{formatTime(seconds)}</Text>
          <Text variant={TextVariant.Number} color="subtle">{`/ ${formatTime(stage.timeline.duration)}`}</Text>
        </View>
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
        <View style={[styles.side, styles.options]}>
          <IconButton
            icon={IconName.SafeArea}
            label="Show TikTok UI"
            isActive={isShowingTikTok}
            onPress={() => setIsShowingTikTok(!isShowingTikTok)}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, minWidth: 0, backgroundColor: colors.well },
  well: {
    flex: 1, minHeight: 0, alignItems: 'center', paddingTop: space.xs, paddingBottom: space.md,
  },
  frame: { height: '100%', aspectRatio: 9 / 16, overflow: 'hidden', borderRadius: radius.large },
  cover: { ...StyleSheet.absoluteFill },
  transport: {
    height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg,
  },
  controls: {
    flexDirection: 'row', alignItems: 'center', gap: space.md,
  },
  side: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.xs,
  },
  options: { justifyContent: 'flex-end' },
});

import { memo, useMemo } from 'react';
import {
  Pressable, ScrollView, StyleSheet, View,
} from 'react-native';
import {
  PanelHeader, Text, TextVariant, colors, radius, space, useHover,
} from '../design-system';
import type EpisodePlayer from '../episode/EpisodePlayer';
import { ShotStatus, type PlayerState } from '../episode/EpisodePlayer';
import type EpisodeStage from '../episode/EpisodeStage';
import scriptLines, { type ScriptLineContent } from './scriptLines';
import useScrollIntoView from './useScrollIntoView';

interface ScriptLineProps {
  line: ScriptLineContent;
  shotIndex: number | null;
  status: ShotStatus;
  spokenWordIndex: number | null;
  player: EpisodePlayer;
}

const ScriptLine = memo(({
  line, shotIndex, status, spokenWordIndex, player,
}: ScriptLineProps) => {
  const { isHovered, hoverHandlers } = useHover();
  const isCurrent = spokenWordIndex !== null;
  const ref = useScrollIntoView(isCurrent);
  const restingNumberColor = status === ShotStatus.Broken ? 'danger' : 'lineNumber';
  const goTo = (wordIndex: number) => {
    if (shotIndex !== null) player.goToWord(shotIndex, wordIndex);
  };
  return (
    <Pressable
      ref={ref}
      role="button"
      disabled={shotIndex === null}
      onPress={() => goTo(0)}
      {...hoverHandlers}
      style={[
        styles.line,
        line.isParagraphStart && styles.paragraphStart,
        isHovered && shotIndex !== null && styles.hoveredLine,
        isCurrent && styles.currentLine,
      ]}
    >
      <Text
        variant={TextVariant.Number}
        color={isCurrent ? 'strong' : restingNumberColor}
        style={styles.lineNumber}
      >
        {shotIndex === null ? '' : shotIndex + 1}
      </Text>
      <Text variant={TextVariant.Script} style={[styles.says, status === ShotStatus.Waiting && styles.unbuilt]}>
        {line.words.length === 0 && <Text variant={TextVariant.Script} color="subtle">(silent)</Text>}
        {line.words.map(({ text, isDialogue }, index) => {
          const isSpoken = index === spokenWordIndex;
          const restingColor = isDialogue ? 'strong' : 'foreground';
          return (
            <Text key={`${index}-${text}`} variant={TextVariant.Script}>
              {index > 0 && ' '}
              <Text
                variant={TextVariant.Script}
                color={isSpoken ? 'onAccent' : restingColor}
                style={isSpoken && styles.spokenWord}
                onPress={(event) => {
                  event.stopPropagation();
                  goTo(index);
                }}
              >
                {text}
              </Text>
            </Text>
          );
        })}
      </Text>
    </Pressable>
  );
});

interface ScriptPanelProps {
  player: EpisodePlayer;
  state: PlayerState;
  stage: EpisodeStage;
}

export function ScriptPanel({ player, state, stage }: ScriptPanelProps) {
  const lines = useMemo(() => scriptLines(stage), [stage]);
  const { shotIndex, wordIndex, previews } = state;
  return (
    <View style={styles.panel}>
      <PanelHeader title="Script">
        {stage.episode.shots.length > 0 && !stage.timeline.isFullyVoiced && (
          <Text variant={TextVariant.Caption} color="subtle" style={styles.timing}>
            {stage.timeline.voiceSegments.length > 0 ? 'The voice needs an update' : 'Estimated timing, no voice yet'}
          </Text>
        )}
      </PanelHeader>
      <ScrollView contentContainerStyle={styles.script}>
        <Text variant={TextVariant.Display} color="strong" style={styles.title}>{stage.episode.title}</Text>
        {lines.length === 0 && (
          <Text color="muted" style={styles.empty}>Your story shows up here once it’s written.</Text>
        )}
        {lines.map((line, index) => {
          const isShot = line.shotId !== null;
          return (
            <ScriptLine
              key={line.key}
              line={line}
              shotIndex={isShot ? index : null}
              status={isShot ? previews[line.shotId!].status : ShotStatus.Waiting}
              spokenWordIndex={isShot && index === shotIndex ? wordIndex : null}
              player={player}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}

const GUTTER_WIDTH = 32;

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    minWidth: 0,
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
    backgroundColor: colors.canvas,
  },
  timing: { paddingRight: space.sm },
  script: { paddingHorizontal: space.sm, paddingBottom: space.xl },
  title: { paddingLeft: GUTTER_WIDTH + space.md, paddingTop: space.sm },
  empty: { paddingLeft: GUTTER_WIDTH + space.md, paddingTop: space.sm },
  line: {
    flexDirection: 'row', paddingVertical: space.xs, paddingRight: space.lg, borderRadius: radius.small,
  },
  paragraphStart: { marginTop: space.lg },
  hoveredLine: { backgroundColor: colors.hover },
  currentLine: { backgroundColor: colors.highlight },
  lineNumber: { width: GUTTER_WIDTH, lineHeight: 24, textAlign: 'right' },
  says: { flex: 1, maxWidth: 560, marginLeft: space.md },
  unbuilt: { opacity: 0.65 },
  spokenWord: { backgroundColor: colors.accent, borderRadius: 4 },
});

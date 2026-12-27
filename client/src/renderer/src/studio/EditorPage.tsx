import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type EpisodePlayer from '../episode/EpisodePlayer';
import type { PlayerState } from '../episode/EpisodePlayer';
import type EpisodeStage from '../episode/EpisodeStage';
import { PreviewPanel } from './PreviewPanel';
import { ScriptPanel } from './ScriptPanel';
import { ShotStrip } from './ShotStrip';
import usePlayerKeys from './usePlayerKeys';

interface EditorPageProps {
  player: EpisodePlayer;
  state: PlayerState;
  stage: EpisodeStage;
  tips: ReactNode;
  buildStep: string | null;
  onShowInstructions: () => void;
}

export function EditorPage({
  player, state, stage, tips, buildStep, onShowInstructions,
}: EditorPageProps) {
  usePlayerKeys(player);
  useEffect(() => () => player.pause(), [player]);

  return (
    <>
      <View style={styles.panels}>
        <PreviewPanel
          player={player}
          state={state}
          stage={stage}
          tips={tips}
          buildStep={buildStep}
          onShowInstructions={onShowInstructions}
        />
        <ScriptPanel player={player} state={state} stage={stage} />
      </View>
      {stage.episode.shots.length > 0 && (
        <ShotStrip player={player} state={state} shots={stage.timeline.shots} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  panels: { flex: 1, minHeight: 0, flexDirection: 'row' },
});

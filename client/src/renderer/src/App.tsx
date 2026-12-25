import { useEffect, useState, useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ExportStatus } from '../../bridge/bridge';
import { Button, colors } from './design-system';
import type EpisodePlayer from './episode/EpisodePlayer';
import studioBridge from './studioBridge';
import { Message } from './studio/Message';
import { PreviewPanel } from './studio/PreviewPanel';
import { ScriptPanel } from './studio/ScriptPanel';
import { ShotStrip } from './studio/ShotStrip';
import { StatusBar } from './studio/StatusBar';
import { WindowHeader } from './studio/WindowHeader';
import usePlayerKeys from './studio/usePlayerKeys';

const { viewer } = studioBridge;

export function App({ player }: { player: EpisodePlayer }) {
  const state = useSyncExternalStore(player.subscribe, player.getState);
  const [exportStatus, setExportStatus] = useState<ExportStatus>({ state: 'idle' });
  const { folder, stage, error } = state;
  usePlayerKeys(player);

  useEffect(() => {
    viewer.onProject((update) => {
      if (update) void player.load(update);
      else player.close();
    });
    viewer.onGo((shotId) => player.go(shotId));
    viewer.onExportStatus(setExportStatus);
    viewer.start();
  }, [player]);

  const problems = [
    exportStatus.state === 'failed' && exportStatus.message.replace(/\n/g, ' '),
    stage && error,
    ...(stage?.timeline.problems.map(({ message }) => message) ?? []),
  ].filter((problem) => typeof problem === 'string');

  return (
    <View style={styles.window}>
      <WindowHeader
        title={stage?.episode.title ?? 'TownStorymaker Studio'}
        exportStatus={exportStatus}
        isExportable={stage !== null && stage.episode.shots.length > 0}
        onExport={viewer.exportVideo}
        onShowExport={viewer.showExport}
      />
      {folder === null && (
        <Message title="No project open" detail="Ask your agent to run “tsmaker open”, or pick a project folder.">
          <Button label="Open a project" onPress={viewer.chooseProject} />
        </Message>
      )}
      {folder !== null && !stage && (
        <Message title="Can't show this project" detail={error ?? ''} isError>
          <Button label="Open another project" onPress={viewer.chooseProject} />
        </Message>
      )}
      {stage && (
        <>
          <View style={styles.panels}>
            <PreviewPanel player={player} state={state} stage={stage} />
            <ScriptPanel player={player} state={state} stage={stage} />
          </View>
          {stage.episode.shots.length > 0 && (
            <ShotStrip player={player} state={state} shots={stage.timeline.shots} />
          )}
          <StatusBar previews={Object.values(state.previews)} problems={problems} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  window: { flex: 1, backgroundColor: colors.canvas },
  panels: { flex: 1, minHeight: 0, flexDirection: 'row' },
});

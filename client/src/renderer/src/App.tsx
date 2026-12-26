import { useEffect, useState, useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';
import { spokenForm } from '../../../../shared/Script';
import type { AssetLibrary, ExportStatus, RecentProject, Song } from '../../bridge/bridge';
import type AssetGallery from './assets/AssetGallery';
import { Button, colors } from './design-system';
import type EpisodePlayer from './episode/EpisodePlayer';
import { ShotStatus } from './episode/EpisodePlayer';
import studioBridge from './studioBridge';
import { AssetsPage } from './studio/AssetsPage';
import { EditorPage } from './studio/EditorPage';
import { HomePage } from './studio/HomePage';
import { InstructionsPage } from './studio/InstructionsPage';
import { Message } from './studio/Message';
import { StatusBar } from './studio/StatusBar';
import { TabBar } from './studio/TabBar';
import { VoicePage } from './studio/VoicePage';
import { WindowHeader } from './studio/WindowHeader';
import useStudioPage, { StudioPage } from './studio/useStudioPage';

const { viewer, music } = studioBridge;

interface AppProps {
  player: EpisodePlayer;
  gallery: AssetGallery;
}

export function App({ player, gallery }: AppProps) {
  const state = useSyncExternalStore(player.subscribe, player.getState);
  const [exportStatus, setExportStatus] = useState<ExportStatus>({ state: 'idle' });
  const [recentProjects, setRecentProjects] = useState<RecentProject[] | null>(null);
  const [library, setLibrary] = useState<AssetLibrary | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [isMusicFirst, setIsMusicFirst] = useState(false);
  const { folder, stage, error } = state;
  const shots = stage?.timeline.shots ?? [];
  const previews = Object.values(state.previews);
  const { page, isVideoNew, showPage } = useStudioPage({
    folder,
    isEmpty: stage !== null && shots.length === 0,
    isWatchable: previews.some(({ status }) => status === ShotStatus.Ready),
  });

  useEffect(() => {
    viewer.onProject((update) => {
      setLibrary(update?.library ?? null);
      if (update) void player.load(update);
      else player.close();
    });
    viewer.onGo((shotId) => {
      player.go(shotId);
      showPage(StudioPage.Editor);
    });
    viewer.onExportStatus(setExportStatus);
    viewer.onRecentProjects(setRecentProjects);
    music.onSongs(setSongs);
    viewer.start();
  }, [player]);

  const showShot = (shotId: string) => {
    player.go(shotId);
    showPage(StudioPage.Editor);
  };

  const problems = [
    exportStatus.state === 'failed' && exportStatus.message.replace(/\n/g, ' '),
    stage && error,
    ...(stage?.timeline.problems.map(({ message }) => message) ?? []),
  ].filter((problem) => typeof problem === 'string');
  const shot = shots[state.shotIndex];

  return (
    <View style={styles.window}>
      <WindowHeader
        title={stage?.episode.title ?? 'TownStorymaker Studio'}
        exportStatus={exportStatus}
        isExportable={shots.length > 0}
        onExport={viewer.exportVideo}
        onShowExport={viewer.showExport}
      >
        {folder !== null && (
          <TabBar
            tabs={[
              { id: StudioPage.Editor, label: 'Editor', isNew: isVideoNew },
              { id: StudioPage.Instructions, label: 'Instructions' },
              { id: StudioPage.Assets, label: 'Assets' },
              { id: StudioPage.Voice, label: 'Voice' },
            ]}
            selectedId={page}
            onSelect={(id) => {
              setIsMusicFirst(false);
              showPage(id);
            }}
          />
        )}
      </WindowHeader>
      {folder === null && recentProjects && (
        <HomePage
          recentProjects={recentProjects}
          onCreate={viewer.createProject}
          onChoose={viewer.chooseProject}
          onOpen={viewer.openRecentProject}
        />
      )}
      {folder !== null && page === StudioPage.Editor && (stage
        ? <EditorPage player={player} state={state} stage={stage} onShowInstructions={() => showPage(StudioPage.Instructions)} />
        : (
          <Message title="Can't show this project" detail={error ?? ''} isError>
            <Button label="Open another project" onPress={viewer.chooseProject} />
          </Message>
        )
      )}
      {folder !== null && page === StudioPage.Instructions && (
        <InstructionsPage
          key={folder}
          folder={folder}
          isStarted={shots.length > 0}
          isExporting={exportStatus.state === 'exporting'}
          onShowVoice={() => showPage(StudioPage.Voice)}
          onShowMusic={() => {
            setIsMusicFirst(true);
            showPage(StudioPage.Assets);
          }}
          onExport={viewer.exportVideo}
          currentShot={shot
            ? { shotId: shot.shotId, word: spokenForm(shot.words[state.wordIndex]?.text ?? '') || null }
            : null}
        />
      )}
      {folder !== null && page === StudioPage.Assets && library && (
        <AssetsPage
          key={folder}
          folder={folder}
          library={library}
          gallery={gallery}
          stage={stage}
          songs={songs}
          isMusicFirst={isMusicFirst}
          onShowShot={showShot}
        />
      )}
      {folder !== null && page === StudioPage.Voice && <VoicePage key={folder} folder={folder} />}
      {shots.length > 0 && <StatusBar previews={previews} problems={problems} />}
    </View>
  );
}

const styles = StyleSheet.create({
  window: { flex: 1, backgroundColor: colors.canvas },
});

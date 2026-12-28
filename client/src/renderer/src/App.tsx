import {
  useEffect, useMemo, useState, useSyncExternalStore,
} from 'react';
import { StyleSheet, View } from 'react-native';
import describeBuild from '../../../../shared/describeBuild';
import {
  AgentStatus, type AssetLibrary, type ExportStatus, type ExportedVideo, type RecentProject, type Song,
} from '../../bridge/bridge';
import { FishStatus } from '../../bridge/fishVoice';
import type AssetGallery from './assets/AssetGallery';
import { Button, colors } from './design-system';
import type EpisodePlayer from './episode/EpisodePlayer';
import { ShotStatus } from './episode/EpisodePlayer';
import studioBridge from './studioBridge';
import { AssetsPage } from './studio/AssetsPage';
import { EditorPage } from './studio/EditorPage';
import { ExportsMenu } from './studio/ExportsMenu';
import { HelpButton } from './studio/HelpButton';
import { HomePage } from './studio/HomePage';
import { InstructionsPage } from './studio/InstructionsPage';
import { Message } from './studio/Message';
import { MusicPage } from './studio/MusicPage';
import { SoundTips } from './studio/SoundTips';
import { StatusBar } from './studio/StatusBar';
import { UpdateButton } from './studio/UpdateButton';
import { VoicePage } from './studio/VoicePage';
import { WindowHeader } from './studio/WindowHeader';
import { WindowTabs, type TabBadges } from './studio/WindowTabs';
import buildProgress from './studio/buildProgress';
import useFishStatus from './studio/useFishStatus';
import useStudioPage, { StudioPage } from './studio/useStudioPage';

const { viewer, music } = studioBridge;

const AGENT_STEPS: Record<AgentStatus, string | null> = {
  [AgentStatus.Idle]: null,
  [AgentStatus.Polishing]: 'Polishing your video',
  [AgentStatus.Changing]: 'Making changes',
};

interface AppProps {
  player: EpisodePlayer;
  gallery: AssetGallery;
}

export function App({ player, gallery }: AppProps) {
  const state = useSyncExternalStore(player.subscribe, player.getState);
  const [exportStatus, setExportStatus] = useState<ExportStatus>({ state: 'idle' });
  const [agentStatus, setAgentStatus] = useState(AgentStatus.Idle);
  const [exportedVideos, setExportedVideos] = useState<ExportedVideo[]>([]);
  const [recentProjects, setRecentProjects] = useState<RecentProject[] | null>(null);
  const [library, setLibrary] = useState<AssetLibrary | null>(null);
  const [songs, setSongs] = useState<Song[] | null>(null);
  const fish = useFishStatus();
  const { folder, stage, error } = state;
  const shots = stage?.timeline.shots ?? [];
  const buildStep = useMemo(
    () => (stage && library ? describeBuild(buildProgress(stage, library)) : null),
    [stage, library],
  );
  // Once every shot is built, there's nothing left to count. But the agent might not be done.
  const agentStep = buildStep ?? (shots.length > 0 ? AGENT_STEPS[agentStatus] : null);
  const isBuilding = buildStep !== null || agentStatus === AgentStatus.Polishing;
  const previews = Object.values(state.previews);
  const {
    page, openStep, isVideoNew, showPage, showStep,
  } = useStudioPage({
    folder,
    isEmpty: stage !== null && shots.length === 0,
    isStarted: shots.length > 0,
    isWatchable: previews.some(({ status }) => status === ShotStatus.Ready),
  });

  useEffect(() => {
    viewer.onProject((update) => {
      setLibrary(update?.library ?? null);
      if (update) void player.load(update);
      else player.close();
    });
    viewer.onRequest((request) => {
      if (request.type === 'show') {
        showPage(request.page as StudioPage);
        return;
      }
      if (request.type === 'go') player.go(request.shotId);
      else player.playFromStart();
      showPage(StudioPage.Editor);
    });
    viewer.onExportStatus(setExportStatus);
    viewer.onAgentStatus(setAgentStatus);
    viewer.onExports(setExportedVideos);
    viewer.onRecentProjects(setRecentProjects);
    music.onSongs(setSongs);
    viewer.start();
  }, [player]);

  const showShot = (shotId: string) => {
    player.go(shotId);
    showPage(StudioPage.Editor);
  };

  const showInstructions = () => showPage(StudioPage.Instructions);

  // Being offline doesn't mean Fish Audio isn't set up.
  const isFishMissing = fish.status === FishStatus.NotInstalled || fish.status === FishStatus.SignedOut;
  const badges: TabBadges = {
    [StudioPage.Editor]: isVideoNew && 'new',
    [StudioPage.Music]: songs?.length === 0 && 'not set up',
    [StudioPage.Voice]: isFishMissing && 'not set up',
  };

  const problems = [
    exportStatus.state === 'failed' && exportStatus.message.replace(/\n/g, ' '),
    stage && error,
    // Before there are any shots, the whole script is missing one.
    ...(shots.length > 0 ? stage!.timeline.problems.map(({ message }) => message) : []),
  ].filter((problem) => typeof problem === 'string');

  return (
    <View style={styles.window}>
      <WindowHeader
        title={stage?.episode.title ?? 'TownStorymaker Studio'}
        actions={(
          <>
            <UpdateButton isExporting={exportStatus.state === 'exporting'} />
            {folder !== null && (
              <ExportsMenu
                key={folder}
                videos={exportedVideos}
                exportStatus={exportStatus}
                isExportable={shots.length > 0}
                isAgentWorking={agentStep !== null}
              />
            )}
            <HelpButton />
          </>
        )}
      >
        {folder !== null && (
          <WindowTabs
            page={page}
            badges={badges}
            onSelect={showPage}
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
        ? (
          <EditorPage
            player={player}
            state={state}
            stage={stage}
            buildStep={buildStep}
            onShowInstructions={showInstructions}
            // The agent adds the voices and music as it goes, so suggesting them any earlier is confusing.
            tips={!isBuilding && (
              <SoundTips
                key={folder}
                stage={stage}
                isFishMissing={isFishMissing}
                hasSongs={Boolean(songs?.length)}
                onShowVoice={() => showPage(StudioPage.Voice)}
                onShowMusic={() => showPage(StudioPage.Music)}
              />
            )}
          />
        ) : (
          <Message title="Can't show this project" detail={error ?? ''} isError>
            <Button label="Open another project" onPress={viewer.chooseProject} />
          </Message>
        )
      )}
      {folder !== null && page === StudioPage.Instructions && (
        <InstructionsPage
          key={folder}
          folder={folder}
          songs={songs ?? []}
          isFishReady={fish.status === FishStatus.Ready}
          isStarted={shots.length > 0}
          isBuilt={shots.length > 0 && !isBuilding}
          isExported={exportedVideos.length > 0}
          openStep={openStep}
          onOpenStep={showStep}
          onShowEditor={() => showPage(StudioPage.Editor)}
          exportStatus={exportStatus}
          onShowVoice={() => showPage(StudioPage.Voice)}
          onShowMusic={() => showPage(StudioPage.Music)}
          onExport={viewer.exportVideo}
          onShowExport={viewer.showExport}
        />
      )}
      {folder !== null && page === StudioPage.Assets && library && (
        <AssetsPage
          key={folder}
          folder={folder}
          library={library}
          gallery={gallery}
          stage={stage}
          onShowShot={showShot}
        />
      )}
      {folder !== null && page === StudioPage.Music && (
        <MusicPage songs={songs ?? []} isStarted={shots.length > 0} onShowInstructions={showInstructions} />
      )}
      {folder !== null && page === StudioPage.Voice && (
        <VoicePage fish={fish} isStarted={shots.length > 0} onShowInstructions={showInstructions} />
      )}
      {(shots.length > 0 || agentStep !== null) && <StatusBar previews={previews} problems={problems} agentStep={agentStep} />}
    </View>
  );
}

const styles = StyleSheet.create({
  window: { flex: 1, backgroundColor: colors.canvas },
});

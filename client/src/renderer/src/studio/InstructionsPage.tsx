import { useRef, useState } from 'react';
import {
  ScrollView, StyleSheet, View, type ScrollViewInstance,
} from 'react-native';
import type { ExportStatus, Song } from '../../../bridge/bridge';
import {
  Button, Text, TextVariant, colors, space,
} from '../design-system';
import { Accordion } from './Accordion';
import { AgentSetup, AgentTabs } from './AgentTabs';
import { NextStep } from './NextStep';
import { PolishStep } from './PolishStep';
import { ScriptStep } from './ScriptStep';
import { SetupItem, SetupTask } from './SetupTask';
import { ShareStep } from './ShareStep';
import { VideoStep } from './VideoStep';
import agentPicture from './pictures/agent.jpg';
import musicPicture from './pictures/music.jpg';
import voicesPicture from './pictures/voices.jpg';
import useAgentApp from './useAgentApp';

export enum InstructionStep {
  SetUp = 'setUp',
  Script = 'script',
  Video = 'video',
  Polish = 'polish',
  Share = 'share',
}

interface InstructionsPageProps {
  folder: string;
  songs: Song[];
  isFishReady: boolean;
  isStarted: boolean;
  isExported: boolean;
  exportStatus: ExportStatus;
  openStep: InstructionStep | null;
  onOpenStep: (step: InstructionStep | null) => void;
  onShowEditor: () => void;
  onShowVoice: () => void;
  onShowMusic: () => void;
  onExport: () => void;
  onShowExport: (fileName: string) => void;
}

export function InstructionsPage({
  folder, songs, isFishReady, isStarted, isExported, exportStatus, openStep, onOpenStep, onShowEditor, onShowVoice, onShowMusic, onExport, onShowExport,
}: InstructionsPageProps) {
  const { app, chooseApp } = useAgentApp();
  const page = useRef<ScrollViewInstance>(null);
  const [finishedStep, setFinishedStep] = useState<InstructionStep | null>(null);
  const showStep = (step: InstructionStep | null, finished: InstructionStep | null = null) => {
    onOpenStep(step);
    setFinishedStep(finished);
    // Steps are long. Without this, the next one would open somewhere in its middle.
    page.current?.scrollTo({ y: 0, animated: false });
  };

  const notStarted = (
    <Text variant={TextVariant.Reading} color="muted">This opens up once your agent starts on the video.</Text>
  );

  return (
    <ScrollView ref={page} style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.heading}>
        <Text variant={TextVariant.Display} color="strong">How to make your video, start to finish</Text>
        <Text color="muted">You chat with an AI, and it makes the video for you. No experience needed.</Text>
      </View>
      <Accordion
        openId={openStep}
        finishedId={finishedStep}
        onOpen={(step) => showStep(step)}
        items={[
          {
            id: InstructionStep.SetUp,
            title: 'Set up',
            detail: 'Get your AI agent, music and voices ready.',
            content: (
              <>
                <SetupTask
                  item={SetupItem.Agent}
                  title="Get an AI agent"
                  picture={agentPicture}
                  detail="This is the AI that will make your video. It comes up with ideas, writes the script and builds every scene. Pick one to set up:"
                >
                  <AgentTabs selected={app} onSelect={chooseApp}><AgentSetup app={app} /></AgentTabs>
                </SetupTask>
                <View style={styles.divider} />
                <SetupTask
                  item={SetupItem.Music}
                  title="Download background music (optional)"
                  picture={musicPicture}
                  detail="These are the songs that will play behind your story. Get one or two from our list of popular picks, then drop the files into the Music tab. Your agent will fit them to your scenes."
                  skipText="If you skip this, your video won’t have music."
                  isDetected={songs.length > 0}
                  action={<Button label={songs.length > 0 ? 'Add more music' : 'Add music'} onPress={onShowMusic} />}
                />
                <View style={styles.divider} />
                <SetupTask
                  item={SetupItem.Voices}
                  title="Set up Fish Audio TTS (optional)"
                  picture={voicesPicture}
                  detail="This is the text-to-speech (TTS) tool that will voice your narrator and characters. We recommend the free model ($0). There’s also a paid one, if you really want to make it nice."
                  skipText="If you skip this, your video falls back to your computer’s built-in voice, which is lower quality."
                  isDetected={isFishReady}
                  doneText="Fish Audio is connected"
                  action={<Button label={isFishReady ? 'Open Voice' : 'Set up Fish Audio'} onPress={onShowVoice} />}
                />
                <NextStep
                  title="Next: write your script"
                  detail="Your agent does the writing. You can add music and voices later, too."
                  buttonLabel="Start writing"
                  onPress={() => showStep(InstructionStep.Script)}
                />
              </>
            ),
          },
          {
            id: InstructionStep.Script,
            title: 'Write the script',
            detail: 'Your agent comes up with ideas and writes it. You pick what you like.',
            content: (
              <ScriptStep folder={folder} app={app} onChooseApp={chooseApp} onNext={() => showStep(InstructionStep.Video)} />
            ),
          },
          {
            id: InstructionStep.Video,
            title: 'Turn it into a video',
            detail: 'One message, and your agent makes every scene.',
            content: <VideoStep folder={folder} />,
          },
          {
            id: InstructionStep.Polish,
            title: 'Polish',
            detail: 'Watch it, and ask for changes until you love it.',
            content: isStarted
              ? <PolishStep folder={folder} onShowEditor={onShowEditor} onNext={() => showStep(InstructionStep.Share, InstructionStep.Polish)} />
              : notStarted,
          },
          {
            id: InstructionStep.Share,
            title: 'Export and share it',
            detail: 'Save your video, then post it for everyone to see.',
            content: isStarted ? (
              <ShareStep
                folder={folder}
                isExported={isExported}
                exportStatus={exportStatus}
                onExport={onExport}
                onShowExport={onShowExport}
              />
            ) : notStarted,
          },
        ]}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  content: {
    width: '100%', maxWidth: 840, alignSelf: 'center', gap: space.xl, paddingHorizontal: space.xl, paddingVertical: 40,
  },
  heading: { gap: space.xs },
  divider: { height: 1, backgroundColor: colors.card },
});

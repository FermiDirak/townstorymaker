import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Button, IconName, Text, colors, space,
} from '../design-system';
import { Accordion } from './Accordion';
import { CopyBox } from './CopyBox';
import { TabBar } from './TabBar';
import {
  improvementPrompts, newStoryPrompt, ownStoryPrompt, type CurrentShot,
} from './prompts';

enum StepId {
  SetUp = 'setUp',
  Script = 'script',
  Finish = 'finish',
}

enum StorySource {
  Own = 'own',
  New = 'new',
}

interface InstructionsPageProps {
  folder: string;
  isStarted: boolean;
  isExporting: boolean;
  currentShot: CurrentShot | null;
  onShowVoice: () => void;
  onShowMusic: () => void;
  onExport: () => void;
}

function Task({ title, detail, children }: { title: string; detail: string; children?: ReactNode }) {
  return (
    <View style={styles.task}>
      <View>
        <Text color="strong" style={styles.taskTitle}>{title}</Text>
        <Text color="muted">{detail}</Text>
      </View>
      {children}
    </View>
  );
}

function ScriptTasks({ folder }: { folder: string }) {
  const [storySource, setStorySource] = useState(StorySource.Own);
  const ownStory = ownStoryPrompt(folder);
  const newStory = newStoryPrompt(folder);
  const prompt = storySource === StorySource.Own ? ownStory : newStory;
  return (
    <>
      <Task title="Paste this into your agent" detail={prompt.detail}>
        <TabBar
          tabs={[
            { id: StorySource.Own, label: ownStory.title },
            { id: StorySource.New, label: newStory.title },
          ]}
          selectedId={storySource}
          onSelect={setStorySource}
        />
        <CopyBox text={prompt.text} />
      </Task>
      <Task
        title="Watch it come together"
        detail="Once the script is ready, your agent shows you a plan, then builds the video. A dot shows up on the Editor tab when the first shot is ready."
      />
    </>
  );
}

export function InstructionsPage({
  folder, isStarted, isExporting, currentShot, onShowVoice, onShowMusic, onExport,
}: InstructionsPageProps) {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Accordion
        firstOpenId={isStarted ? StepId.Finish : StepId.SetUp}
        items={[
          {
            id: StepId.SetUp,
            title: 'Set up',
            detail: 'Get your agent, voices and music ready.',
            content: (
              <>
                <Task
                  title="Open your agent"
                  detail="Use an AI app that can work with files on this computer, such as Claude Code or Codex. A chat website won’t work, because it can’t reach your project."
                />
                <Task title="Set up voices" detail="Connect Fish Audio for professional-quality voices. Without it, your video uses your computer’s built-in voice.">
                  <View style={styles.buttons}><Button label="Open Voice" onPress={onShowVoice} /></View>
                </Task>
                <Task title="Add music" detail="Most shorts use one or two songs. You can add them later, too.">
                  <View style={styles.buttons}><Button label="Open Music" onPress={onShowMusic} /></View>
                </Task>
              </>
            ),
          },
          {
            id: StepId.Script,
            title: 'Generating the script',
            detail: 'Bring your own story, or get help writing one.',
            content: <ScriptTasks folder={folder} />,
          },
          {
            id: StepId.Finish,
            title: 'Tweaking and exporting the video',
            detail: 'Ask for changes until you’re happy, then save the video.',
            content: isStarted ? (
              <>
                {improvementPrompts(folder, currentShot).map(({ title, detail, text }) => (
                  <Task key={title} title={title} detail={detail}><CopyBox text={text} /></Task>
                ))}
                <Task title="Export the video" detail="Saves a video file that’s ready for TikTok, Reels and Shorts.">
                  <View style={styles.buttons}>
                    <Button
                      label={isExporting ? 'Exporting…' : 'Export'}
                      icon={IconName.Export}
                      isDisabled={isExporting}
                      onPress={onExport}
                    />
                  </View>
                </Task>
              </>
            ) : <Text color="muted">Prompts for changing and exporting your video show up here once your agent adds the first shots.</Text>,
          },
        ]}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  content: {
    width: '100%', maxWidth: 736, alignSelf: 'center', paddingHorizontal: space.xl, paddingVertical: 40,
  },
  task: { gap: space.md },
  taskTitle: { fontWeight: '600' },
  buttons: { flexDirection: 'row' },
});

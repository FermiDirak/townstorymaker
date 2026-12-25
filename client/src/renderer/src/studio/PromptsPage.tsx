import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Text, TextVariant, colors, space,
} from '../design-system';
import studioBridge from '../studioBridge';
import { CopyBox } from './CopyBox';
import { TabBar } from './TabBar';
import {
  improvementPrompts, newStoryPrompt, ownStoryPrompt, type CurrentShot,
} from './prompts';

enum StorySource {
  Own = 'own',
  New = 'new',
}

interface PromptsPageProps {
  folder: string;
  isStarted: boolean;
  currentShot: CurrentShot | null;
}

function Step({ title, detail, children }: { title: string; detail: string; children?: ReactNode }) {
  return (
    <View style={styles.step}>
      <Text variant={TextVariant.Script} color="strong">{title}</Text>
      <Text color="muted">{detail}</Text>
      {children && <View style={styles.stepContent}>{children}</View>}
    </View>
  );
}

function useInstallCommand(): string | null {
  const [installCommand, setInstallCommand] = useState<string | null>(null);
  useEffect(() => {
    const look = async () => setInstallCommand(await studioBridge.viewer.findInstallCommand());
    const onFocus = () => void look();
    onFocus();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);
  return installCommand;
}

export function PromptsPage({ folder, isStarted, currentShot }: PromptsPageProps) {
  const [isStarting] = useState(!isStarted);
  const [storySource, setStorySource] = useState(StorySource.Own);
  const installCommand = useInstallCommand();
  const ownStory = ownStoryPrompt(folder);
  const newStory = newStoryPrompt(folder);
  const startPrompt = storySource === StorySource.Own ? ownStory : newStory;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      {installCommand && (
        <Step
          title="First, add the tsmaker command"
          detail="Your agent uses it to build and check the video, and it isn't on this computer yet. Paste this into your terminal. This message goes away when it's done."
        >
          <CopyBox text={installCommand} label="Copy command" />
        </Step>
      )}
      {isStarting && (
        <>
          <Step title="1. Open your coding agent" detail="Claude Code, Codex, or any agent that can edit files and run commands on this computer." />
          <Step title="2. Paste this prompt" detail={startPrompt.detail}>
            <TabBar
              tabs={[
                { id: StorySource.Own, label: ownStory.title },
                { id: StorySource.New, label: newStory.title },
              ]}
              selectedId={storySource}
              onSelect={setStorySource}
            />
            <CopyBox text={startPrompt.text} label="Copy prompt" />
          </Step>
          <Step title="3. Watch it in the Editor" detail="A dot shows up on the Editor tab when the first shot is ready. To change something, tell your agent." />
        </>
      )}
      {isStarted && improvementPrompts(folder, currentShot).map(({ title, detail, text }) => (
        <Step key={title} title={title} detail={detail}>
          <CopyBox text={text} label="Copy prompt" />
        </Step>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  content: {
    width: '100%', maxWidth: 688, alignSelf: 'center', gap: 32, paddingHorizontal: space.xl, paddingVertical: 40,
  },
  step: { gap: space.xs },
  stepContent: { gap: space.sm, marginTop: space.sm },
});

import { StyleSheet, View } from 'react-native';
import type { AgentApp } from '../../../bridge/agentApps';
import { guideLinks } from '../../../bridge/guides';
import {
  Button, Text, TextVariant, colors, radius, space,
} from '../design-system';
import { CopyBox } from './CopyBox';
import { Link } from './Link';
import { NextStep } from './NextStep';
import { OpenProjectTask } from './OpenProjectTask';
import { PromptTabs } from './PromptTabs';
import { TickTask } from './TickTask';
import { ideasPrompt, scriptFixes, scriptPrompt } from './prompts';
import { Task } from './useTicks';

interface ScriptStepProps {
  folder: string;
  app: AgentApp;
  onChooseApp: (app: AgentApp) => void;
  onSkip: () => void;
  onNext: () => void;
}

/** Writing the script. This is where the chat that makes the whole video starts. */
export function ScriptStep({
  folder, app, onChooseApp, onSkip, onNext,
}: ScriptStepProps) {
  return (
    <>
      <OpenProjectTask folder={folder} app={app} onChooseApp={onChooseApp} />
      <View style={styles.skip}>
        <Text variant={TextVariant.Reading} color="strong" style={styles.skipText}>Already have a script?</Text>
        <Button label="Skip to the video" onPress={onSkip} />
      </View>
      <TickTask
        task={Task.Ideas}
        title="Get some ideas"
        detail="Send this to your agent. It comes up with five ideas for you. Don’t like them? Say “more”."
      >
        <CopyBox text={ideasPrompt(folder)} isShort />
        <Text variant={TextVariant.Reading} color="muted">
          {'Want even more to pick from? '}
          <Link label="Steal one of our 50" url={guideLinks.storyIdeas} />
        </Text>
      </TickTask>
      <TickTask
        task={Task.Script}
        title="Found one you like? Get the script"
        detail="Send this in the same chat. If you haven’t said which idea you want, your agent asks for its number. Then it writes the whole thing."
      >
        <CopyBox text={scriptPrompt} />
      </TickTask>
      <TickTask
        task={Task.Chat}
        title="Chat until you love it"
        detail="Every version ends with three ways to make it better, so you can just reply with a number. Or ask for anything you want, like “add a dog”. If something feels off, find it here:"
      >
        <PromptTabs label="Script problems" fixes={scriptFixes} />
        <Text variant={TextVariant.Reading} color="muted">
          {'Want to get really good at this? Read about '}
          <Link label="first lines" url={guideLinks.firstLine} />
          {', '}
          <Link label="twists" url={guideLinks.twistEnding} />
          {' and '}
          <Link label="the whole script" url={guideLinks.scriptTemplate} />
          {', or '}
          <Link label="see all of them" url={guideLinks.all} />
          .
        </Text>
      </TickTask>
      <NextStep
        title="Next: turn it into a video"
        detail="When you love your script, stay in the same chat. You just need one more message."
        buttonLabel="I love my script"
        onPress={onNext}
      />
    </>
  );
}

const styles = StyleSheet.create({
  skip: {
    flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md, paddingHorizontal: space.lg, borderRadius: radius.medium, backgroundColor: colors.canvas,
  },
  skipText: { flex: 1 },
});

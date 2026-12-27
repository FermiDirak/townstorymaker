import { StyleSheet, View } from 'react-native';
import { guideLinks } from '../../../bridge/guides';
import {
  Button, Text, TextVariant,
} from '../design-system';
import { Link } from './Link';
import { NextStep } from './NextStep';
import { PromptTabs } from './PromptTabs';
import { TickTask } from './TickTask';
import { videoFixes } from './prompts';

interface PolishStepProps {
  folder: string;
  onShowEditor: () => void;
  onNext: () => void;
}

/** Watching the video, and asking for changes in the same chat. */
export function PolishStep({ folder, onShowEditor, onNext }: PolishStepProps) {
  return (
    <>
      <TickTask
        folder={folder}
        id="watch"
        title="Watch it with the sound on"
        detail="Wait until your agent says it’s ready, then watch the whole thing. Listen closely, because your agent can’t hear the voices or the music."
      >
        <View style={styles.buttons}><Button label="Watch it in the Editor" onPress={onShowEditor} /></View>
      </TickTask>
      <TickTask
        folder={folder}
        id="change"
        title="Ask for changes until you love it"
        detail="Pause the video on the part you mean, then tell your agent in the same chat. It can see where you paused, so you can just say “make this part funnier”. Not sure how to say it? Find it here:"
      >
        <PromptTabs label="Video problems" fixes={videoFixes} />
        <Text variant={TextVariant.Reading} color="muted">
          {'Want to get really good at this? Read about '}
          <Link label="fixing a shot" url={guideLinks.fixAShot} />
          {', '}
          <Link label="funny faces" url={guideLinks.reactionFaces} />
          {' and '}
          <Link label="the viral look" url={guideLinks.viralLook} />
          .
        </Text>
      </TickTask>
      <NextStep
        title="Next: export and share it"
        detail="Love it? Save it as a video, then show everyone."
        buttonLabel="I love my video"
        onPress={onNext}
      />
    </>
  );
}

const styles = StyleSheet.create({
  buttons: { flexDirection: 'row' },
});

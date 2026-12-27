import { StyleSheet, View } from 'react-native';
import type { ExportStatus } from '../../../bridge/bridge';
import { guideLinks } from '../../../bridge/guides';
import {
  Button, IconName, Text, TextVariant, space,
} from '../design-system';
import { Link } from './Link';
import { PromptTabs } from './PromptTabs';
import { TickTask } from './TickTask';
import FILE_BROWSER from './fileBrowser';
import { videoFixes } from './prompts';

interface FinishStepProps {
  folder: string;
  exportStatus: ExportStatus;
  onShowEditor: () => void;
  onExport: () => void;
  onShowExport: (fileName: string) => void;
}

/** Watching the video, asking for changes in the same chat, and saving it. */
export function FinishStep({
  folder, exportStatus, onShowEditor, onExport, onShowExport,
}: FinishStepProps) {
  const isExporting = exportStatus.state === 'exporting';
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
      <TickTask
        folder={folder}
        id="export"
        title="Export your video"
        detail={`This saves it as a video file that’s the right shape for TikTok, Reels and Shorts, then shows it to you in ${FILE_BROWSER}. Changed something afterwards? Export it again.`}
      >
        <View style={styles.buttons}>
          <Button
            label={isExporting ? `Exporting ${exportStatus.percent}%` : 'Export'}
            icon={IconName.Export}
            isPrimary={!isExporting}
            percent={isExporting ? exportStatus.percent : null}
            isDisabled={isExporting}
            onPress={onExport}
          />
          {exportStatus.state === 'done' && <Button label={`Show in ${FILE_BROWSER}`} onPress={() => onShowExport(exportStatus.fileName)} />}
        </View>
      </TickTask>
    </>
  );
}

const styles = StyleSheet.create({
  buttons: { flexDirection: 'row', gap: space.sm },
});

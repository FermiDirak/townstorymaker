import { StyleSheet, View } from 'react-native';
import type { ExportStatus } from '../../../bridge/bridge';
import { guideLinks } from '../../../bridge/guides';
import {
  Button, IconName, Text, TextVariant, space,
} from '../design-system';
import IS_MAC from '../isMac';
import { CopyBox } from './CopyBox';
import { Link } from './Link';
import { TickTask } from './TickTask';
import FILE_BROWSER from './fileBrowser';
import { captionPrompt } from './prompts';

const GOOGLE_DRIVE = 'Put the video in Google Drive, then download it on your phone.';
const waysToPhone = IS_MAC ? [
  { phone: 'iPhone', way: 'In Finder, click AirDrop on the left, then drag the video onto your phone.' },
  { phone: 'Android', way: GOOGLE_DRIVE },
] : [
  { phone: 'iPhone or Android', way: GOOGLE_DRIVE },
];

interface ShareStepProps {
  folder: string;
  isExported: boolean;
  exportStatus: ExportStatus;
  onExport: () => void;
  onShowExport: (fileName: string) => void;
}

/** Saving the video, and getting it onto TikTok, Shorts and Reels. */
export function ShareStep({
  folder, isExported, exportStatus, onExport, onShowExport,
}: ShareStepProps) {
  const isExporting = exportStatus.state === 'exporting';
  return (
    <>
      <TickTask
        folder={folder}
        id="export"
        isDetected={isExported}
        title="Export your video"
        detail={`This saves it as a video file that’s the right shape for TikTok, Shorts and Reels, then shows it to you in ${FILE_BROWSER}. All your exports are under Exports, at the top right. Changed something afterwards? Export it again.`}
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
      <TickTask
        folder={folder}
        id="phone"
        title="Get it on your phone"
        detail="You’ll post it from the TikTok, YouTube and Instagram apps there."
      >
        <View style={styles.ways}>
          {waysToPhone.map(({ phone, way }) => (
            <Text key={phone} variant={TextVariant.Reading}>
              <Text variant={TextVariant.Reading} color="strong" style={styles.phone}>{`${phone}: `}</Text>
              {way}
            </Text>
          ))}
        </View>
      </TickTask>
      <TickTask
        folder={folder}
        id="caption"
        title="Get a caption"
        detail="Send this in the same chat. Your agent writes a few, and you pick one."
      >
        <CopyBox text={captionPrompt} />
      </TickTask>
      <TickTask
        folder={folder}
        id="post"
        title="Post it"
        detail="Post it on TikTok, YouTube Shorts and Instagram Reels. Make sure it’s set to public, because all three can start you on private if you’re under 18. If you are, ask a parent first."
      >
        <Text variant={TextVariant.Reading} color="muted">
          {'Not sure what to tap? '}
          <Link label="See the settings for each app" url={guideLinks.postYourVideo} />
        </Text>
      </TickTask>
      <Text variant={TextVariant.Reading} color="muted">
        {'Posted it? Read about '}
        <Link label="getting more views" url={guideLinks.noViews} />
        {', '}
        <Link label="making money" url={guideLinks.makeMoney} />
        {' and '}
        <Link label="turning it into a series" url={guideLinks.makeASeries} />
        .
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  buttons: { flexDirection: 'row', gap: space.sm },
  ways: { gap: space.sm },
  phone: { fontWeight: '600' },
});

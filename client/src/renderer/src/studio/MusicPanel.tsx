import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { Song } from '../../../bridge/bridge';
import { converterSites } from '../../../bridge/popularSongs';
import {
  Button, PanelHeader, Text, TextVariant, colors, space,
} from '../design-system';
import studioBridge from '../studioBridge';
import { MusicDropArea } from './MusicDropArea';
import { PopularSongs } from './PopularSongs';
import { SongList } from './SongList';

const { music } = studioBridge;

const FILE_BROWSER = navigator.userAgent.includes('Mac') ? 'Finder' : 'Explorer';

interface StepProps {
  number: number;
  title: string;
  detail: string;
  children: ReactNode;
}

function Step({
  number, title, detail, children,
}: StepProps) {
  return (
    <View style={styles.step}>
      <View style={styles.number}><Text color="onAccent">{number}</Text></View>
      <View style={styles.stepContent}>
        <View>
          <Text variant={TextVariant.Script} color="strong">{title}</Text>
          <Text color="muted">{detail}</Text>
        </View>
        {children}
      </View>
    </View>
  );
}

export function MusicPanel({ songs }: { songs: Song[] }) {
  return (
    <View style={styles.panel}>
      <ScrollView style={styles.guide} contentContainerStyle={styles.steps}>
        <View>
          <Text variant={TextVariant.Display} color="strong">Add music in three steps</Text>
          <Text color="muted">Most shorts use a few songs, like one for the buildup and one for the climax.</Text>
        </View>
        <Step number={1} title="Pick songs" detail="These are popular in “In this town” videos. Copy the link of each one you like.">
          <PopularSongs onOpen={music.openLink} />
          <Text variant={TextVariant.Caption} color="subtle">
            Many songs are copyrighted. Check that you can use one before you post your video.
          </Text>
        </Step>
        <Step number={2} title="Convert to mp3" detail="Open either site and paste each link.">
          <View style={styles.sites}>
            {converterSites.map(({ name, url }) => (
              <Button key={url} label={name} onPress={() => music.openLink(url)} />
            ))}
          </View>
        </Step>
        <Step number={3} title="Add them here" detail="Already have music files? Start with this step.">
          <MusicDropArea onDrop={music.add} onChoose={music.choose} />
        </Step>
      </ScrollView>
      <View style={styles.library}>
        <PanelHeader title="Your music" detail="all projects">
          <Button label={`Show in ${FILE_BROWSER}`} onPress={music.showFolder} />
        </PanelHeader>
        {songs.length === 0
          ? (
            <View style={styles.empty}>
              <Text color="strong">No music yet</Text>
              <Text color="muted" style={styles.emptyDetail}>Songs you add show up here, ready to play.</Text>
            </View>
          )
          : (
            <ScrollView contentContainerStyle={styles.songs}>
              <SongList songs={songs} onDelete={music.delete} />
            </ScrollView>
          )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, minHeight: 0, flexDirection: 'row' },
  guide: { flex: 1, minWidth: 0 },
  steps: {
    width: '100%', maxWidth: 760, gap: space.xl, padding: space.lg, paddingBottom: space.xl,
  },
  step: { flexDirection: 'row', gap: space.md },
  number: {
    width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.accent,
  },
  stepContent: { flex: 1, minWidth: 0, gap: space.md },
  sites: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  library: {
    width: '38%', minWidth: 340, maxWidth: 600, borderLeftWidth: 1, borderLeftColor: colors.border, backgroundColor: colors.sidebar,
  },
  songs: { padding: space.sm },
  empty: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xs, padding: space.lg,
  },
  emptyDetail: { textAlign: 'center' },
});

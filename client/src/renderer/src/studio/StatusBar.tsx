import { StyleSheet, View } from 'react-native';
import {
  Icon, IconName, Text, TextVariant, colors, size, space,
} from '../design-system';
import { ShotStatus, type ShotPreview } from '../episode/EpisodePlayer';

interface StatusBarProps {
  previews: ShotPreview[];
  problems: string[];
}

export function StatusBar({ previews, problems }: StatusBarProps) {
  const brokenCount = previews.filter(({ status }) => status === ShotStatus.Broken).length;
  const readyCount = previews.filter(({ status }) => status === ShotStatus.Ready).length;
  const messages = [...problems];
  if (brokenCount > 0) {
    messages.push(`${brokenCount} ${brokenCount === 1 ? 'shot has an error' : 'shots have errors'}`);
  }
  if (messages.length === 0 && readyCount === previews.length) return null;
  return (
    <View style={styles.bar}>
      {messages.length > 0 && (
        <View style={styles.problem}>
          <Icon name={IconName.Warning} color="danger" size={12} />
          <Text variant={TextVariant.Caption} color="danger" numberOfLines={1} selectable>
            {messages.join(' · ')}
          </Text>
        </View>
      )}
      <View style={styles.spacer} />
      {readyCount < previews.length && (
        <Text variant={TextVariant.Caption} color="onStatusBar">{`${readyCount} of ${previews.length} shots ready`}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: size.statusBar,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    paddingHorizontal: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.statusBar,
  },
  problem: {
    flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: space.xs,
  },
  spacer: { flex: 1 },
});

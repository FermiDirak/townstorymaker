import { ActivityIndicator, StyleSheet, View } from 'react-native';
import {
  Icon, IconName, Text, TextVariant, colors, size, space,
} from '../design-system';
import { ShotStatus, type ShotPreview } from '../episode/EpisodePlayer';

interface StatusBarProps {
  previews: ShotPreview[];
  problems: string[];
  /** What the agent is working on, or null when it has nothing left to do. */
  agentStep: string | null;
}

export function StatusBar({ previews, problems, agentStep }: StatusBarProps) {
  const brokenCount = previews.filter(({ status }) => status === ShotStatus.Broken).length;
  const messages = [...problems];
  if (brokenCount > 0) {
    messages.push(`${brokenCount} ${brokenCount === 1 ? 'shot has an error' : 'shots have errors'}`);
  }
  if (messages.length === 0 && agentStep === null) return null;
  return (
    <View style={styles.bar}>
      {agentStep !== null && (
        <View role="status" style={styles.build}>
          <ActivityIndicator size={12} color={colors.accent} />
          <Text color="strong" numberOfLines={1}>{agentStep}</Text>
        </View>
      )}
      {messages.length > 0 && (
        <View style={styles.problem}>
          <Icon name={IconName.Warning} color="danger" size={12} />
          <Text variant={TextVariant.Caption} color="danger" numberOfLines={1} selectable>
            {messages.join(' · ')}
          </Text>
        </View>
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
  build: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});

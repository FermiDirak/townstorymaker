import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { size, space } from '../tokens';
import { Text, TextVariant } from './Text';

interface PanelHeaderProps {
  title: string;
  detail?: string;
  children?: ReactNode;
}

export function PanelHeader({ title, detail, children }: PanelHeaderProps) {
  return (
    <View style={styles.header}>
      <Text color="strong" style={styles.title}>{title}</Text>
      {detail && <Text variant={TextVariant.Caption} color="subtle">{detail}</Text>}
      <View style={styles.actions}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    // Lets a popup in the header hang over the panel below.
    zIndex: 1,
    height: size.panelHeader,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingLeft: space.lg,
    paddingRight: space.sm,
  },
  title: { fontWeight: '600', fontVariant: ['tabular-nums'] },
  actions: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center' },
});

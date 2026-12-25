import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';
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
      <Text variant={TextVariant.Mono} color="strong">{title}</Text>
      {detail && <Text variant={TextVariant.Mono} color="subtle">{detail}</Text>}
      <View style={styles.actions}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: size.panelHeader,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingLeft: space.md,
    paddingRight: space.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.panelHeader,
  },
  actions: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center' },
});

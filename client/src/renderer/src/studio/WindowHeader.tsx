import { StyleSheet, View } from 'react-native';
import type { ReactNode } from 'react';
import {
  Text, colors, size, space,
} from '../design-system';
import IS_MAC from '../isMac';

interface WindowHeaderProps {
  title: string;
  /** Shown on the right. */
  actions: ReactNode;
  children?: ReactNode;
}

export function WindowHeader({ title, actions, children }: WindowHeaderProps) {
  return (
    <View id="window-header" style={styles.header}>
      <View style={[styles.side, styles.title]}>
        <Text color="muted" numberOfLines={1}>{title}</Text>
      </View>
      {children}
      <View style={[styles.side, styles.actions]}>{actions}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    // Lets a popup in the header hang over the page below.
    zIndex: 1,
    height: size.header,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.titleBar,
  },
  side: { flex: 1, minWidth: 0 },
  // Leaves room for the window's buttons, which are inside the header on a Mac.
  title: { paddingLeft: IS_MAC ? 72 : space.sm },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: space.sm },
});

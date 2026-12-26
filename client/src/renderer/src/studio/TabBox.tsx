import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  Text, colors, radius, space, useHover,
} from '../design-system';

function Tab({ name, isSelected, onPress }: { name: string; isSelected: boolean; onPress: () => void }) {
  const { isHovered, hoverHandlers } = useHover();
  return (
    <Pressable
      role="tab"
      aria-selected={isSelected}
      onPress={onPress}
      {...hoverHandlers}
      style={[styles.tab, isHovered && styles.hovered, isSelected && styles.selected]}
    >
      <Text color={isSelected ? 'strong' : 'muted'} style={styles.tabLabel}>{name}</Text>
    </Pressable>
  );
}

interface TabBoxProps<T extends { name: string }> {
  /** What the tabs are, for screen readers. */
  label: string;
  tabs: T[];
  selected: T;
  onSelect: (tab: T) => void;
  children: ReactNode;
}

/** A box with tabs along the top, and something about the selected one inside. */
export function TabBox<T extends { name: string }>({
  label, tabs, selected, onSelect, children,
}: TabBoxProps<T>) {
  return (
    <View style={styles.box}>
      <View role="tablist" aria-label={label} style={styles.tabs}>
        {tabs.map((tab) => (
          <Tab key={tab.name} name={tab.name} isSelected={tab === selected} onPress={() => onSelect(tab)} />
        ))}
      </View>
      <View role="tabpanel" aria-label={selected.name} style={styles.panel}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: radius.medium, borderWidth: 1, borderColor: colors.secondary, overflow: 'hidden',
  },
  tabs: {
    flexDirection: 'row', flexWrap: 'wrap', borderBottomWidth: 1, borderBottomColor: colors.secondary, backgroundColor: colors.well,
  },
  tab: {
    height: 40, justifyContent: 'center', paddingHorizontal: space.xl, borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  hovered: { backgroundColor: colors.hover },
  selected: { borderBottomColor: colors.accent, backgroundColor: colors.canvas },
  tabLabel: { fontWeight: '500' },
  panel: { gap: space.lg, padding: space.xl, backgroundColor: colors.canvas },
});

import { Pressable, StyleSheet, View } from 'react-native';
import {
  Text, colors, radius, size, space, useHover,
} from '../design-system';

interface Tab<T extends string> {
  id: T;
  label: string;
  isNew?: boolean;
}

interface TabBarProps<T extends string> {
  tabs: Tab<T>[];
  selectedId: T;
  onSelect: (id: T) => void;
}

function TabButton({
  label, isSelected, isNew, onPress,
}: { label: string; isSelected: boolean; isNew: boolean; onPress: () => void }) {
  const { isHovered, hoverHandlers } = useHover();
  return (
    <Pressable
      role="tab"
      aria-selected={isSelected}
      aria-label={isNew ? `${label}, new` : label}
      onPress={onPress}
      {...hoverHandlers}
      style={[styles.tab, isHovered && styles.hovered, isSelected && styles.selected]}
    >
      <Text color={isSelected || isNew ? 'strong' : 'muted'}>{label}</Text>
      {isNew && <View style={styles.dot} />}
    </Pressable>
  );
}

export function TabBar<T extends string>({ tabs, selectedId, onSelect }: TabBarProps<T>) {
  return (
    <View role="tablist" style={styles.bar}>
      {tabs.map(({ id, label, isNew = false }) => (
        <TabButton
          key={id}
          label={label}
          isSelected={id === selectedId}
          isNew={isNew}
          onPress={() => onSelect(id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  tab: {
    height: size.control,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: space.md,
    borderRadius: radius.small,
  },
  hovered: { backgroundColor: colors.hover },
  selected: { backgroundColor: colors.card },
  dot: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent,
  },
});

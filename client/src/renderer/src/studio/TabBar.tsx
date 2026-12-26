import { Pressable, StyleSheet, View } from 'react-native';
import {
  Text, colors, radius, size, space, useHover,
} from '../design-system';

interface Tab<T extends string> {
  id: T;
  label: string;
}

interface TabBarProps<T extends string> {
  tabs: Tab<T>[];
  selectedId: T;
  onSelect: (id: T) => void;
}

function TabButton({
  label, isSelected, onPress,
}: { label: string; isSelected: boolean; onPress: () => void }) {
  const { isHovered, hoverHandlers } = useHover();
  return (
    <Pressable
      role="tab"
      aria-selected={isSelected}
      onPress={onPress}
      {...hoverHandlers}
      style={[styles.tab, isHovered && styles.hovered, isSelected && styles.selected]}
    >
      <Text color={isSelected ? 'strong' : 'muted'}>{label}</Text>
    </Pressable>
  );
}

export function TabBar<T extends string>({ tabs, selectedId, onSelect }: TabBarProps<T>) {
  return (
    <View role="tablist" style={styles.bar}>
      {tabs.map(({ id, label }) => (
        <TabButton
          key={id}
          label={label}
          isSelected={id === selectedId}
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
    paddingHorizontal: space.md,
    borderRadius: radius.small,
  },
  hovered: { backgroundColor: colors.hover },
  selected: { backgroundColor: colors.card },
});

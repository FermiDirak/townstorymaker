import { Pressable, StyleSheet, View } from 'react-native';
import {
  Icon, IconName, Text, colors, radius, space, useHover,
} from '../design-system';
import { StudioPage } from './useStudioPage';

const TABS = [
  { page: StudioPage.Instructions, label: 'Instructions', icon: IconName.List },
  { page: StudioPage.Editor, label: 'Editor', icon: IconName.Film },
  { page: StudioPage.Assets, label: 'Assets', icon: IconName.Box },
  { page: StudioPage.Music, label: 'Music', icon: IconName.Music },
  { page: StudioPage.Voice, label: 'Voice', icon: IconName.Microphone },
];

interface WindowTabProps {
  label: string;
  icon: IconName;
  isSelected: boolean;
  badge: string | false;
  onPress: () => void;
}

function WindowTab({
  label, icon, isSelected, badge, onPress,
}: WindowTabProps) {
  const { isHovered, hoverHandlers } = useHover();
  const color = isSelected || isHovered ? 'onButton' : 'muted';
  return (
    <Pressable
      role="tab"
      aria-selected={isSelected}
      aria-label={badge ? `${label}, ${badge}` : label}
      onPress={onPress}
      {...hoverHandlers}
      style={[styles.tab, isHovered && styles.hovered, isSelected && styles.selected]}
    >
      <Icon name={icon} color={color} />
      <Text color={color} style={styles.label}>{label}</Text>
      {badge && <View style={styles.dot} />}
    </Pressable>
  );
}

/** Tabs with a dot, and what the dot means for screen readers. */
export type TabBadges = Partial<Record<StudioPage, string | false>>;

interface WindowTabsProps {
  page: StudioPage;
  badges: TabBadges;
  onSelect: (page: StudioPage) => void;
}

export function WindowTabs({ page: selectedPage, badges, onSelect }: WindowTabsProps) {
  return (
    <View role="tablist" style={styles.tabs}>
      {TABS.map(({ page, label, icon }) => (
        <WindowTab
          key={page}
          label={label}
          icon={icon}
          isSelected={page === selectedPage}
          badge={badges[page] ?? false}
          onPress={() => onSelect(page)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row', gap: 2, padding: 3, borderRadius: radius.medium + 1, backgroundColor: colors.border,
  },
  tab: {
    height: 28, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.md, borderRadius: radius.small,
  },
  hovered: { backgroundColor: colors.hover },
  selected: { backgroundColor: colors.button },
  label: { fontWeight: '500' },
  dot: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent,
  },
});

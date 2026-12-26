import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  Icon, IconName, Text, TextVariant, colors, radius, space, useHover,
} from '../design-system';

interface AccordionItem<T extends string> {
  id: T;
  title: string;
  detail: string;
  content: ReactNode;
}

interface AccordionProps<T extends string> {
  items: AccordionItem<T>[];
  openId: T | null;
  onOpen: (id: T | null) => void;
}

interface AccordionHeaderProps {
  number: number;
  title: string;
  detail: string;
  isOpen: boolean;
  onPress: () => void;
}

function AccordionHeader({
  number, title, detail, isOpen, onPress,
}: AccordionHeaderProps) {
  const { isHovered, hoverHandlers } = useHover();
  return (
    <Pressable
      role="button"
      aria-label={title}
      aria-expanded={isOpen}
      onPress={onPress}
      {...hoverHandlers}
      style={[styles.header, isHovered && styles.hovered]}
    >
      <View style={[styles.number, isOpen && styles.openNumber]}>
        <Text color={isOpen ? 'onAccent' : 'muted'}>{number}</Text>
      </View>
      <View style={styles.heading}>
        <Text variant={TextVariant.Script} color="strong">{title}</Text>
        <Text color="muted">{detail}</Text>
      </View>
      <Icon name={isOpen ? IconName.Collapse : IconName.Expand} color="muted" />
    </Pressable>
  );
}

/** Numbered steps, with one open at a time. */
export function Accordion<T extends string>({ items, openId, onOpen }: AccordionProps<T>) {
  return (
    <View style={styles.items}>
      {items.map(({
        id, title, detail, content,
      }, index) => {
        const isOpen = id === openId;
        return (
          <View key={id} style={styles.item}>
            <AccordionHeader
              number={index + 1}
              title={title}
              detail={detail}
              isOpen={isOpen}
              onPress={() => onOpen(isOpen ? null : id)}
            />
            {isOpen && <View style={styles.content}>{content}</View>}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  items: { gap: space.md },
  item: {
    borderRadius: radius.medium, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.sidebar, overflow: 'hidden',
  },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.lg, paddingHorizontal: space.xl,
  },
  hovered: { backgroundColor: colors.hover },
  number: {
    width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.card,
  },
  openNumber: { backgroundColor: colors.accent },
  heading: { flex: 1, minWidth: 0 },
  content: {
    gap: space.xxl, padding: space.xl, paddingTop: space.lg, paddingBottom: space.xxl, paddingLeft: space.xl + 24 + space.md,
  },
});

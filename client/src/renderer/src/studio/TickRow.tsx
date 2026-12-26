import { useRef, type ReactNode } from 'react';
import {
  Pressable, StyleSheet, View, type ViewInstance,
} from 'react-native';
import {
  Icon, IconName, Text, TextColorContext, TextVariant, colors, space, useHover,
} from '../design-system';
import throwConfetti from './throwConfetti';

const NUMBER_WIDTH = 24;
const BOX_SIZE = 18;

interface TickRowProps {
  title: string;
  detail: string;
  isTicked: boolean;
  onToggle: () => void;
  /** More text under the detail. */
  children?: ReactNode;
}

/** A checkbox with text that turns green once it's ticked. */
export function TickRow({
  title, detail, isTicked, onToggle, children,
}: TickRowProps) {
  const { isHovered, hoverHandlers } = useHover();
  const box = useRef<ViewInstance>(null);
  const toggle = () => {
    // On the web, a View is an HTML element.
    if (!isTicked && box.current) throwConfetti(box.current as unknown as HTMLElement);
    onToggle();
  };
  return (
    <Pressable
      role="checkbox"
      aria-checked={isTicked}
      aria-label={title}
      onPress={toggle}
      {...hoverHandlers}
      style={styles.row}
    >
      <View style={styles.boxColumn}>
        <View ref={box} style={[styles.box, isHovered && styles.hoveredBox, isTicked && styles.tickedBox]}>
          <View style={[styles.tick, !isTicked && styles.hiddenTick]}>
            <Icon name={IconName.Check} color="onSuccess" size={12} />
          </View>
        </View>
      </View>
      <View style={styles.text}>
        <TextColorContext.Provider value={isTicked ? 'done' : null}>
          <Text variant={TextVariant.Script} color="strong" style={styles.title}>{title}</Text>
          <Text variant={TextVariant.Reading} color="muted">{detail}</Text>
          {children}
        </TextColorContext.Provider>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The boxes line up under the step's number, and the text under its title.
  row: { flexDirection: 'row', gap: space.md, marginLeft: -(NUMBER_WIDTH + space.md) },
  boxColumn: { width: NUMBER_WIDTH, alignItems: 'center', paddingTop: 3 },
  box: {
    width: BOX_SIZE, height: BOX_SIZE, alignItems: 'center', justifyContent: 'center', borderRadius: 4, borderWidth: 1.5, borderColor: colors.subtle,
  },
  hoveredBox: { borderColor: colors.strong },
  tickedBox: { borderColor: colors.done, backgroundColor: colors.done },
  // Changes to these fade in: see base.css.
  tick: { opacity: 1, transform: [{ scale: 1 }] },
  hiddenTick: { opacity: 0, transform: [{ scale: 0.3 }] },
  text: { flex: 1, gap: space.xs },
  title: { fontWeight: '600' },
});

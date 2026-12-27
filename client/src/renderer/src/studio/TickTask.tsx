import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { TextColorContext, space } from '../design-system';
import { TickRow } from './TickRow';
import useTick from './useTick';

interface TickTaskProps {
  /** Ticks are remembered for each project, because every video starts over. */
  folder: string;
  id: string;
  title: string;
  detail: string;
  /** Whether the app can tell it's done. This ticks the box until the user changes it. */
  isDetected?: boolean;
  children?: ReactNode;
}

/** One thing to do for this video, with a checkbox to keep track. */
export function TickTask({
  folder, id, title, detail, isDetected = false, children,
}: TickTaskProps) {
  const { isTicked, toggle } = useTick(`tick.${id}.${folder}`, isDetected);
  return (
    <View role="group" style={styles.task}>
      <TickRow title={title} detail={detail} isTicked={isTicked} onToggle={toggle} />
      <TextColorContext.Provider value={isTicked ? 'done' : null}>{children}</TextColorContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({ task: { gap: space.lg } });

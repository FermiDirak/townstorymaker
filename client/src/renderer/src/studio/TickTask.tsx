import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { TextColorContext, space } from '../design-system';
import { TickRow } from './TickRow';
import { useTick, type Task } from './useTicks';

interface TickTaskProps {
  task: Task;
  title: string;
  detail: string;
  children?: ReactNode;
}

/** One thing to do for this video, with a checkbox to keep track. */
export function TickTask({
  task, title, detail, children,
}: TickTaskProps) {
  const { isTicked, toggle } = useTick(task);
  return (
    <View role="group" style={styles.task}>
      <TickRow title={title} detail={detail} isTicked={isTicked} onToggle={toggle} />
      <TextColorContext.Provider value={isTicked ? 'doneSoft' : null}>{children}</TextColorContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({ task: { gap: space.lg } });

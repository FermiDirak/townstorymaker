import type { ReactNode } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import {
  Text, TextColorContext, TextVariant, radius, space,
} from '../design-system';
import { TickRow } from './TickRow';
import { useTick, type Task } from './useTicks';

interface SetupTaskProps {
  task: Task;
  title: string;
  detail: string;
  picture: string;
  /** What happens without it, for optional tasks. */
  skipText?: string;
  /** Shown once the app finds it set up. */
  doneText?: string;
  /** A button under the text. */
  action?: ReactNode;
  /** Anything that needs the full width. */
  children?: ReactNode;
}

/** Something to get ready before the first video, with a picture. */
export function SetupTask({
  task, title, detail, picture, skipText, doneText, action, children,
}: SetupTaskProps) {
  const { isTicked, toggle } = useTick(task);
  return (
    <View role="group" style={styles.task}>
      <View style={styles.top}>
        <View style={styles.main}>
          <TickRow title={title} detail={detail} isTicked={isTicked} onToggle={toggle}>
            {skipText && <Text color="subtle" style={styles.skipText}>{skipText}</Text>}
            {doneText && <Text variant={TextVariant.Reading} color="strong" style={styles.doneText}>{doneText}</Text>}
          </TickRow>
          {action && <View style={styles.action}>{action}</View>}
        </View>
        <Image source={{ uri: picture }} style={styles.picture} />
      </View>
      <TextColorContext.Provider value={isTicked ? 'doneSoft' : null}>{children}</TextColorContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({
  task: { gap: space.xl },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xxl },
  main: { flex: 1, gap: space.lg },
  action: { flexDirection: 'row' },
  picture: { width: 184, height: 138, borderRadius: radius.large },
  skipText: { marginTop: space.sm },
  doneText: { marginTop: space.xs },
});

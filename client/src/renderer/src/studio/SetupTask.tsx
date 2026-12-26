import type { ReactNode } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import {
  Text, TextColorContext, TextVariant, radius, space,
} from '../design-system';
import { TickRow } from './TickRow';
import useTick from './useTick';

export enum SetupItem {
  Agent = 'agent',
  Music = 'music',
  Voices = 'voices',
}

interface SetupTaskProps {
  item: SetupItem;
  title: string;
  detail: string;
  picture: string;
  /** What happens without it, for optional tasks. */
  skipText?: string;
  /** Whether the app found it already set up. This ticks the box until the user changes it. */
  isDetected?: boolean;
  /** Shown once it's set up. */
  doneText?: string;
  /** A button under the text. */
  action?: ReactNode;
  /** Anything that needs the full width. */
  children?: ReactNode;
}

/** Setup is the same for every project, so its ticks are remembered for the whole app. */
export function SetupTask({
  item, title, detail, picture, skipText, isDetected = false, doneText, action, children,
}: SetupTaskProps) {
  const { isTicked, toggle } = useTick(`setup.${item}`, isDetected);
  return (
    <View role="group" style={styles.task}>
      <View style={styles.top}>
        <View style={styles.main}>
          <TickRow title={title} detail={detail} isTicked={isTicked} onToggle={toggle}>
            {skipText && <Text color="subtle" style={styles.skipText}>{skipText}</Text>}
            {isDetected && doneText && <Text variant={TextVariant.Reading} color="strong" style={styles.doneText}>{doneText}</Text>}
          </TickRow>
          {action && <View style={styles.action}>{action}</View>}
        </View>
        <Image source={{ uri: picture }} style={styles.picture} />
      </View>
      <TextColorContext.Provider value={isTicked ? 'done' : null}>{children}</TextColorContext.Provider>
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

import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Text, TextVariant, colors, radius, space,
} from '../design-system';
import { CopyButton } from './CopyButton';

const MAX_HEIGHT = 128;
const FADE_HEIGHT = 48;
/** Shows there's more to scroll to. */
const FADE = `linear-gradient(#000 calc(100% - ${FADE_HEIGHT}px), transparent)`;

interface CopyBoxProps {
  text: string;
  /** Shows the start of a long text. The rest scrolls. */
  isShort?: boolean;
  /** Another button, next to Copy. */
  action?: ReactNode;
}

export function CopyBox({ text, isShort = false, action }: CopyBoxProps) {
  const [hasMore, setHasMore] = useState(true);
  const prompt = <Text variant={TextVariant.Mono} selectable style={styles.text}>{text}</Text>;
  return (
    <View style={styles.box}>
      <View style={styles.actions}>
        <CopyButton text={text} label="Copy prompt" isPrimary />
        {action}
      </View>
      {isShort ? (
        <div style={{ maskImage: hasMore ? FADE : undefined }}>
          <ScrollView
            style={styles.shortText}
            scrollEventThrottle={16}
            onContentSizeChange={(_width, height) => setHasMore(height > MAX_HEIGHT)}
            onScroll={({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }) => {
              setHasMore(contentOffset.y + layoutMeasurement.height < contentSize.height - 2);
            }}
          >
            {prompt}
          </ScrollView>
        </div>
      ) : prompt}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: space.md,
    padding: space.md,
    borderRadius: radius.medium,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.well,
  },
  text: { lineHeight: 18 },
  shortText: { maxHeight: MAX_HEIGHT },
  actions: { flexDirection: 'row', gap: space.sm },
});

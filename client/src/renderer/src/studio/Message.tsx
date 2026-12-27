import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Text, TextVariant, colors, space,
} from '../design-system';

interface MessageProps {
  title: string;
  detail: string;
  isError?: boolean;
  children?: ReactNode;
}

export function Message({
  title, detail, isError = false, children,
}: MessageProps) {
  return (
    <View style={styles.message}>
      <Text variant={TextVariant.Script} color={isError ? 'danger' : 'strong'} style={styles.title}>{title}</Text>
      <Text variant={isError ? TextVariant.Mono : TextVariant.Body} color="muted" selectable style={styles.detail}>
        {detail}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  message: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    padding: space.xl,
    backgroundColor: colors.canvas,
  },
  title: { textAlign: 'center' },
  detail: { maxWidth: 520, textAlign: 'center', marginBottom: space.sm },
});

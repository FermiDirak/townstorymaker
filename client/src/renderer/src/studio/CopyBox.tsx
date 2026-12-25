import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Button, IconName, Text, TextVariant, colors, radius, space,
} from '../design-system';

const COPIED_MS = 2000;

interface CopyBoxProps {
  text: string;
  label: string;
}

export function CopyBox({ text, label }: CopyBoxProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const isCopied = copiedText === text;

  useEffect(() => {
    if (copiedText === null) return undefined;
    const timer = setTimeout(() => setCopiedText(null), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copiedText]);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopiedText(text);
  };

  return (
    <View style={styles.box}>
      <Text variant={TextVariant.Mono} selectable style={styles.text}>{text}</Text>
      <View style={styles.actions}>
        <Button
          label={isCopied ? 'Copied' : label}
          icon={isCopied ? IconName.Check : IconName.Copy}
          isPrimary
          onPress={() => void copy()}
        />
      </View>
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
  actions: { flexDirection: 'row' },
});

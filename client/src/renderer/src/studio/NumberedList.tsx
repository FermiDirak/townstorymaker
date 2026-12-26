import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TextVariant, space } from '../design-system';

export function NumberedList({ items }: { items: ReactNode[] }) {
  return (
    <View style={styles.list}>
      {items.map((item, index) => (
        <View key={index} style={styles.item}>
          <Text variant={TextVariant.Reading} color="muted" style={styles.number}>{`${index + 1}.`}</Text>
          <Text variant={TextVariant.Reading} style={styles.text}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  item: { flexDirection: 'row', gap: space.sm },
  number: { width: space.lg },
  text: { flex: 1 },
});

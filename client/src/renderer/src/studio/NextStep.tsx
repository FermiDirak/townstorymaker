import { StyleSheet, View } from 'react-native';
import {
  Button, Text, TextVariant, colors, space,
} from '../design-system';

interface NextStepProps {
  title: string;
  detail: string;
  buttonLabel: string;
  onPress: () => void;
}

/** Closes a step of the Instructions tab and leads to the next one. */
export function NextStep({
  title, detail, buttonLabel, onPress,
}: NextStepProps) {
  return (
    <>
      <View style={styles.divider} />
      <View style={styles.row}>
        <View style={styles.text}>
          <Text variant={TextVariant.Script} color="strong" style={styles.title}>{title}</Text>
          <Text variant={TextVariant.Reading} color="muted">{detail}</Text>
        </View>
        <Button label={buttonLabel} isPrimary isLarge onPress={onPress} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  divider: { height: 1, backgroundColor: colors.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xl },
  text: { flex: 1, gap: space.xs },
  title: { fontWeight: '600' },
});

import { StyleSheet } from 'react-native';
import { Text, TextVariant } from '../design-system';
import studioBridge from '../studioBridge';

/** Opens in the user's browser. Main only opens addresses it knows, so add new ones to its list. */
export function Link({ label, url }: { label: string; url: string }) {
  return (
    <Text role="link" variant={TextVariant.Reading} color="link" style={styles.link} onPress={() => studioBridge.viewer.openLink(url)}>{label}</Text>
  );
}

const styles = StyleSheet.create({
  link: { textDecorationLine: 'underline' },
});

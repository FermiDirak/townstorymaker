import { StyleSheet, View } from 'react-native';

export function AppButtons() {
  return (
    <View style={styles.overlay}>
      <View style={styles.caption} />
      <View style={styles.buttons}>
        {['profile', 'like', 'comment', 'share', 'sound'].map((name) => <View key={name} style={styles.button} />)}
      </View>
    </View>
  );
}

const SHADE = 'rgba(255, 255, 255, 0.45)';

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  caption: {
    position: 'absolute', left: '4%', right: '20%', bottom: '4%', height: '12%', borderRadius: 4, backgroundColor: SHADE,
  },
  buttons: {
    position: 'absolute', right: '4%', bottom: '5%', width: '11%', height: '42%', justifyContent: 'space-between',
  },
  button: {
    width: '100%', aspectRatio: 1, borderRadius: 999, backgroundColor: SHADE,
  },
});

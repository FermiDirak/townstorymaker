import { useRef, type ComponentRef } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import type { TimelineShot } from '../../../../../shared/Timeline';
import {
  colors, radius, space, useHover,
} from '../design-system';

interface ScrubberProps {
  shots: TimelineShot[];
  seconds: number;
  onSeek: (seconds: number) => void;
}

export function Scrubber({ shots, seconds, onSeek }: ScrubberProps) {
  const track = useRef<ComponentRef<typeof View>>(null);
  const { isHovered, hoverHandlers } = useHover();
  const total = shots.at(-1)?.end ?? 0;
  const seek = ({ nativeEvent }: GestureResponderEvent) => {
    const { left, width } = (track.current as unknown as HTMLElement).getBoundingClientRect();
    const fraction = Math.min(1, Math.max(0, (nativeEvent.pageX - left) / width));
    onSeek(fraction * (total - 0.01));
  };
  return (
    <View
      ref={track}
      {...hoverHandlers}
      style={styles.track}
      onStartShouldSetResponder={() => total > 0}
      onResponderGrant={seek}
      onResponderMove={seek}
    >
      {shots.map(({ shotId, start, end }) => {
        const played = Math.min(1, Math.max(0, (seconds - start) / (end - start)));
        return (
          <View key={shotId} style={[styles.shot, isHovered && styles.hoveredShot, { flex: end - start }]}>
            <View style={[styles.played, { width: `${played * 100}%` }]} />
          </View>
        );
      })}
      {total > 0 && <View style={[styles.handle, { left: `${Math.min(1, seconds / total) * 100}%` }]} />}
    </View>
  );
}

const HANDLE_SIZE = 12;

const styles = StyleSheet.create({
  track: {
    height: 16, flexDirection: 'row', alignItems: 'center', gap: 2, marginHorizontal: space.lg, cursor: 'pointer',
  },
  shot: {
    height: 4, overflow: 'hidden', borderRadius: radius.pill, backgroundColor: colors.secondary,
  },
  hoveredShot: { height: 6 },
  played: { height: '100%', backgroundColor: colors.accent },
  handle: {
    position: 'absolute', width: HANDLE_SIZE, height: HANDLE_SIZE, marginLeft: -HANDLE_SIZE / 2, borderRadius: radius.pill, backgroundColor: colors.prominent, pointerEvents: 'none',
  },
});

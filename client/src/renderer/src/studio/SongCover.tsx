import { Pressable, StyleSheet } from 'react-native';
import {
  Icon, IconName, radius, useHover,
} from '../design-system';

const GRADIENTS = [
  ['#61afef', '#4d5fcc'], ['#e58fb0', '#8a4fa3'], ['#e5b06b', '#c2565f'],
  ['#89ca78', '#2f8580'], ['#b78bea', '#5a56b8'], ['#5cc4cf', '#3b6ea5'],
];

interface SongCoverProps {
  /** Which colors to use. The same number always looks the same. */
  design: number;
  label: string;
  /** Shown instead of the colors, in a video's shape. */
  thumbnail?: string | null;
  isWide?: boolean;
  isPlaying?: boolean;
  onPress: () => void;
}

/** A song's picture, or a colorful tile, with a play button. */
export function SongCover({
  design, label, thumbnail = null, isWide = false, isPlaying = false, onPress,
}: SongCoverProps) {
  const { isHovered, hoverHandlers } = useHover();
  const [from, to] = GRADIENTS[design % GRADIENTS.length];
  return (
    <Pressable role="button" aria-label={label} onPress={onPress} {...hoverHandlers} style={[styles.cover, isWide && styles.wide]}>
      <div
        title={label}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          background: thumbnail
            ? `linear-gradient(#0005, #0005), url(${thumbnail}) center / cover`
            : `linear-gradient(135deg, ${from}, ${to})`,
          filter: isHovered ? 'brightness(1.15)' : undefined,
        }}
      >
        <Icon name={isPlaying ? IconName.Pause : IconName.Play} color="onAccent" size={14} />
      </div>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cover: {
    width: 30, height: 30, overflow: 'hidden', borderRadius: radius.medium,
  },
  wide: { width: 54 },
});

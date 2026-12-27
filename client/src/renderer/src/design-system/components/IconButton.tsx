import { Pressable, StyleSheet } from 'react-native';
import { colors, type ColorName } from '../theme';
import { radius, size } from '../tokens';
import { useHover } from '../useHover';
import { Icon, type IconName } from './Icon';

interface IconButtonProps {
  icon: IconName;
  label: string;
  onPress?: () => void;
  isProminent?: boolean;
  isActive?: boolean;
  /** Bigger and yellow, for something the user should look at. */
  isWarning?: boolean;
}

export function IconButton({
  icon, label, onPress, isProminent = false, isActive = false, isWarning = false,
}: IconButtonProps) {
  const { isHovered, hoverHandlers } = useHover();
  let color: ColorName = isActive || isHovered ? 'strong' : 'muted';
  if (isProminent) color = 'onProminent';
  if (isWarning) color = 'warning';
  let iconSize = 16;
  if (isProminent) iconSize = 18;
  if (isWarning) iconSize = 28;
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      {...hoverHandlers}
      style={[
        styles.button,
        isActive && styles.hovered,
        isProminent && styles.prominent,
        isWarning && styles.warning,
        isHovered && (isProminent ? styles.prominentHovered : styles.hovered),
      ]}
    >
      <Icon name={icon} color={color} size={iconSize} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: size.control,
    height: size.control,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.small,
  },
  hovered: { backgroundColor: colors.card },
  prominent: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: colors.prominent,
  },
  warning: { width: 36, height: 36 },
  prominentHovered: { backgroundColor: colors.prominentHover },
});

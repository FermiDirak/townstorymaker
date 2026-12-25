import { Pressable, StyleSheet } from 'react-native';
import { colors } from '../theme';
import { radius, size } from '../tokens';
import { useHover } from '../useHover';
import { Icon, type IconName } from './Icon';

interface IconButtonProps {
  icon: IconName;
  label: string;
  onPress?: () => void;
  isProminent?: boolean;
  isActive?: boolean;
}

export function IconButton({
  icon, label, onPress, isProminent = false, isActive = false,
}: IconButtonProps) {
  const { isHovered, hoverHandlers } = useHover();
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
        isHovered && (isProminent ? styles.prominentHovered : styles.hovered),
      ]}
    >
      <Icon name={icon} color={isProminent || isActive || isHovered ? 'strong' : 'muted'} size={isProminent ? 16 : 14} />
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
    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.secondary,
  },
  prominentHovered: { backgroundColor: colors.secondaryHover },
});

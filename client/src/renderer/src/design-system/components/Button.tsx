import { Pressable, StyleSheet } from 'react-native';
import { colors } from '../theme';
import { radius, size, space } from '../tokens';
import { useHover } from '../useHover';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

interface ButtonProps {
  label: string;
  description?: string;
  icon?: IconName;
  onPress?: () => void;
  isDisabled?: boolean;
  isPrimary?: boolean;
}

export function Button({
  label, description, icon, onPress, isDisabled = false, isPrimary = false,
}: ButtonProps) {
  const { isHovered, hoverHandlers } = useHover();
  return (
    <Pressable
      role="button"
      aria-label={description}
      onPress={onPress}
      disabled={isDisabled}
      {...hoverHandlers}
      style={[
        styles.button,
        isPrimary && styles.primary,
        isHovered && !isDisabled && (isPrimary ? styles.primaryHovered : styles.hovered),
      ]}
    >
      {icon && <Icon name={icon} color="onButton" />}
      <Text color="onButton">{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: size.control,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: space.md,
    borderRadius: radius.small,
    backgroundColor: colors.button,
  },
  hovered: { backgroundColor: colors.buttonHover },
  primary: { backgroundColor: colors.accent },
  primaryHovered: { backgroundColor: colors.accentHover },
});

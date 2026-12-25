import { Pressable, StyleSheet } from 'react-native';
import { colors } from '../theme';
import { radius, size, space } from '../tokens';
import { useHover } from '../useHover';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

interface ButtonProps {
  label: string;
  icon?: IconName;
  onPress?: () => void;
  isDisabled?: boolean;
}

export function Button({
  label, icon, onPress, isDisabled = false,
}: ButtonProps) {
  const { isHovered, hoverHandlers } = useHover();
  return (
    <Pressable
      role="button"
      onPress={onPress}
      disabled={isDisabled}
      {...hoverHandlers}
      style={[styles.button, isHovered && !isDisabled && styles.hovered]}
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
});

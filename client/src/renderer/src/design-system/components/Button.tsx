import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '../theme';
import { radius, size, space } from '../tokens';
import { useHover } from '../useHover';
import { Icon, type IconName } from './Icon';
import { Text, TextColorContext, TextVariant } from './Text';

interface ButtonProps {
  label: string;
  description?: string;
  icon?: IconName;
  onPress?: () => void;
  isDisabled?: boolean;
  isPrimary?: boolean;
  /** For the one button that moves the whole page forward. */
  isLarge?: boolean;
  /** From 0 to 100, while it's working. Fills the button from left to right. */
  percent?: number | null;
}

export function Button({
  label, description, icon, onPress, isDisabled = false, isPrimary = false, isLarge = false, percent = null,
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
        isLarge && styles.large,
        isPrimary && styles.primary,
        isHovered && !isDisabled && (isPrimary ? styles.primaryHovered : styles.hovered),
      ]}
    >
      {percent !== null && <View role="progressbar" aria-valuenow={percent} style={[styles.progress, { width: `${percent}%` }]} />}
      {icon && <Icon name={icon} color="onButton" />}
      {/* Stays readable on the button when the text around it turns another color. */}
      <TextColorContext.Provider value={null}>
        <Text variant={isLarge ? TextVariant.Reading : TextVariant.Body} color="onButton">{label}</Text>
      </TextColorContext.Provider>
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
    overflow: 'hidden',
    borderRadius: radius.small,
    backgroundColor: colors.button,
  },
  progress: {
    position: 'absolute',
    // Behind the icon and the label.
    zIndex: -1,
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.accent,
  },
  large: { height: size.controlLarge, paddingHorizontal: space.xl },
  hovered: { backgroundColor: colors.buttonHover },
  primary: { backgroundColor: colors.accent },
  primaryHovered: { backgroundColor: colors.accentHover },
});

import {
  useEffect, useRef, type ComponentRef, type ReactNode,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';
import { radius, space } from '../tokens';

interface PopoverProps {
  label: string;
  /** What it hangs from. */
  button: ReactNode;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** A box that hangs under a button. Clicking anywhere else or pressing Escape closes it. */
export function Popover({
  label, button, isOpen, onClose, children,
}: PopoverProps) {
  const root = useRef<ComponentRef<typeof View>>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOutside = ({ target }: PointerEvent) => {
      if (!(root.current as unknown as HTMLElement | null)?.contains(target as Node)) close.current();
    };
    const closeOnEscape = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') close.current();
    };
    window.addEventListener('pointerdown', closeOutside);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('pointerdown', closeOutside);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  return (
    <View ref={root}>
      {button}
      {isOpen && <View role="dialog" aria-label={label} style={styles.box}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: space.xs,
    width: 360,
    gap: space.md,
    padding: space.lg,
    paddingTop: space.md,
    borderRadius: radius.large,
    borderWidth: 1,
    borderColor: colors.secondary,
    backgroundColor: colors.canvas,
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
  },
});

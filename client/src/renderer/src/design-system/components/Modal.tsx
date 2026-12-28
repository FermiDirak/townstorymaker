import { useEffect, useRef, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { space } from '../tokens';
import { IconName } from './Icon';
import { IconButton } from './IconButton';
import { Text, TextVariant } from './Text';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A window in the middle of the app, with the rest dimmed. Clicking outside it or pressing Escape closes it. */
export function Modal({ title, onClose, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => { dialog.current!.showModal(); }, []);

  return (
    // base.css has its looks, because the dimmed part can't be styled from here.
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={onClose}
      // The content fills the box, so only a click outside lands on the dialog itself.
      onPointerDown={({ target }) => { if (target === dialog.current) onClose(); }}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text variant={TextVariant.Display} color="strong">{title}</Text>
          <IconButton icon={IconName.Close} label="Close" onPress={onClose} />
        </View>
        {children}
      </View>
    </dialog>
  );
}

const styles = StyleSheet.create({
  content: { gap: space.lg, padding: space.xl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});

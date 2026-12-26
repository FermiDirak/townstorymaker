import { useState, type DragEvent } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import {
  Icon, IconName, Text, TextVariant, colors, radius, space, useHover,
} from '../design-system';

interface MusicDropAreaProps {
  onDrop: (files: File[]) => void;
  onChoose: () => void;
}

export function MusicDropArea({ onDrop, onChoose }: MusicDropAreaProps) {
  const [isDraggedOver, setIsDraggedOver] = useState(false);
  const { isHovered, hoverHandlers } = useHover();

  const dragOver = (event: DragEvent) => {
    event.preventDefault();
    setIsDraggedOver(true);
  };
  const dragLeave = ({ currentTarget, relatedTarget }: DragEvent) => {
    if (!currentTarget.contains(relatedTarget as Node | null)) setIsDraggedOver(false);
  };
  const drop = (event: DragEvent) => {
    event.preventDefault();
    setIsDraggedOver(false);
    const files = [...event.dataTransfer.files];
    if (files.length > 0) onDrop(files);
  };

  return (
    <div onDragOver={dragOver} onDragLeave={dragLeave} onDrop={drop}>
      <Pressable
        role="button"
        aria-label="Add music"
        onPress={onChoose}
        {...hoverHandlers}
        style={[styles.area, isHovered && styles.hovered, isDraggedOver && styles.draggedOver]}
      >
        <Icon name={IconName.Sound} color={isDraggedOver ? 'strong' : 'muted'} size={22} />
        <Text color="strong">{isDraggedOver ? 'Let go to add it' : 'Drop music files here, or click to choose them'}</Text>
        <Text variant={TextVariant.Caption} color="subtle">mp3, wav, m4a, aac, ogg or flac</Text>
      </Pressable>
    </div>
  );
}

const styles = StyleSheet.create({
  area: {
    width: '100%',
    alignItems: 'center',
    gap: space.xs,
    padding: space.xl,
    borderRadius: radius.medium,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.secondaryHover,
    backgroundColor: colors.well,
  },
  hovered: { backgroundColor: colors.hover },
  draggedOver: { borderColor: colors.accent, backgroundColor: colors.card },
});

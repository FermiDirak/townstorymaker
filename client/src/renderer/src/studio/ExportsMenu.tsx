import { useEffect, useState } from 'react';
import {
  Image, Pressable, ScrollView, StyleSheet, View,
} from 'react-native';
import type { ExportStatus, ExportedVideo } from '../../../bridge/bridge';
import {
  Button, Icon, IconButton, IconName, Popover, Text, TextVariant, colors, radius, space, useHover,
} from '../design-system';
import studioBridge from '../studioBridge';
import FILE_BROWSER from './fileBrowser';
import formatDay from './formatDay';

const { viewer } = studioBridge;

const BYTES_PER_MB = 1_000_000;

interface ExportRowProps {
  video: ExportedVideo;
  isNew: boolean;
}

function ExportRow({ video: { fileName, exportedAt, bytes }, isNew }: ExportRowProps) {
  const { isHovered, hoverHandlers } = useHover();
  const [thumbnailURL, setThumbnailURL] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    void viewer.loadExportThumbnail(fileName).then((url) => { if (isCurrent) setThumbnailURL(url); });
    return () => { isCurrent = false; };
  }, [fileName, exportedAt]);

  return (
    <View {...hoverHandlers} style={[styles.row, (isNew || isHovered) && styles.highlighted]}>
      <Pressable
        role="button"
        aria-label={`Watch ${fileName}`}
        onPress={() => viewer.watchExport(fileName)}
        style={styles.video}
      >
        <View style={styles.thumbnail}>
          {thumbnailURL
            ? <Image source={{ uri: thumbnailURL }} style={styles.picture} />
            : <Icon name={IconName.Film} color="muted" />}
        </View>
        <View style={styles.details}>
          <Text variant={TextVariant.Reading} color="strong" numberOfLines={1}>{fileName}</Text>
          <Text color={isNew ? 'done' : 'muted'}>
            {`${isNew ? 'Just exported' : formatDay(new Date(exportedAt))} · ${Math.max(1, Math.round(bytes / BYTES_PER_MB))} MB`}
          </Text>
        </View>
      </Pressable>
      <IconButton
        icon={IconName.Folder}
        label={`Show ${fileName} in ${FILE_BROWSER}`}
        onPress={() => viewer.showExport(fileName)}
      />
    </View>
  );
}

interface ExportsMenuProps {
  videos: ExportedVideo[];
  exportStatus: ExportStatus;
  isExportable: boolean;
  isAgentWorking: boolean;
}

/** The project's exported videos, and the button that makes a new one. Opens by itself when one is finished. */
export function ExportsMenu({
  videos, exportStatus, isExportable, isAgentWorking,
}: ExportsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const percent = exportStatus.state === 'exporting' ? exportStatus.percent : null;
  const isExporting = percent !== null;
  const newFileName = exportStatus.state === 'done' ? exportStatus.fileName : null;
  const progress = isExporting ? `Exporting ${percent}%` : null;

  useEffect(() => { if (newFileName !== null) setIsOpen(true); }, [newFileName]);

  return (
    <Popover
      label="Exports"
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      button={(
        <Button
          label={progress ?? 'Exports'}
          icon={IconName.Export}
          percent={percent}
          onPress={() => setIsOpen(!isOpen)}
        />
      )}
    >
      <Text variant={TextVariant.Caption} color="subtle">Your exports</Text>
      {videos.length === 0
        ? <Text color="muted">Your finished videos will show up here.</Text>
        : (
          <ScrollView style={styles.list} contentContainerStyle={styles.rows}>
            {videos.map((video) => (
              <ExportRow key={video.fileName} video={video} isNew={video.fileName === newFileName} />
            ))}
          </ScrollView>
        )}
      {exportStatus.state === 'failed' && <Text color="danger">{exportStatus.message}</Text>}
      <View style={styles.actions}>
        {isAgentWorking && isExportable && <Text color="muted" style={styles.note}>Your agent is still working on this video.</Text>}
        <Button
          label={progress ?? 'Export video'}
          icon={IconName.Export}
          isPrimary={!isExporting}
          percent={percent}
          isDisabled={isExporting || !isExportable}
          onPress={viewer.exportVideo}
        />
      </View>
    </Popover>
  );
}

const styles = StyleSheet.create({
  // Shows four and a bit, so it's clear there are more.
  list: { maxHeight: 316, marginHorizontal: -space.sm },
  rows: { gap: space.xs },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingRight: space.sm, borderRadius: radius.medium,
  },
  highlighted: { backgroundColor: colors.hover },
  video: {
    flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.sm,
  },
  thumbnail: {
    width: 32,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: radius.small,
    backgroundColor: colors.card,
  },
  picture: { width: '100%', height: '100%' },
  details: { flex: 1, minWidth: 0, gap: 2 },
  actions: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: space.md,
  },
  note: { flex: 1 },
});

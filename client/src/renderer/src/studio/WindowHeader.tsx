import { StyleSheet, View } from 'react-native';
import type { ExportStatus } from '../../../bridge/bridge';
import {
  Button, IconName, Text, colors, size, space,
} from '../design-system';

interface WindowHeaderProps {
  title: string;
  exportStatus: ExportStatus;
  isExportable: boolean;
  onExport: () => void;
  onShowExport: () => void;
}

export function WindowHeader({
  title, exportStatus, isExportable, onExport, onShowExport,
}: WindowHeaderProps) {
  const isExporting = exportStatus.state === 'exporting';
  return (
    <View id="window-header" style={styles.header}>
      <View style={styles.side} />
      <Text color="muted">{title}</Text>
      <View style={[styles.side, styles.actions]}>
        {exportStatus.state === 'done' && <Button label="Show file" onPress={onShowExport} />}
        {isExportable && (
          <Button
            label={isExporting ? `Exporting ${exportStatus.percent}%` : 'Export'}
            icon={IconName.Export}
            isDisabled={isExporting}
            onPress={onExport}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: size.header,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.titleBar,
  },
  side: { flex: 1 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: space.sm },
});

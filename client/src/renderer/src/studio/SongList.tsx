import { useEffect, useState, useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Song } from '../../../bridge/bridge';
import {
  IconButton, IconName, Text, TextVariant, colors, radius, space,
} from '../design-system';
import SongPlayer from '../music/SongPlayer';
import { SongCover } from './SongCover';
import { formatTime } from './formatTime';

interface SongListProps {
  songs: Song[];
  onDelete: (fileName: string) => void;
}

function designFor(fileName: string): number {
  return [...fileName].reduce((sum, letter) => sum + letter.codePointAt(0)!, 0);
}

export function SongList({ songs, onDelete }: SongListProps) {
  const [player] = useState(() => new SongPlayer());
  const {
    url, isPlaying, time, duration, hasFailed,
  } = useSyncExternalStore(player.subscribe, player.getState);
  const isMissing = url !== null && !songs.some((song) => song.url === url);

  useEffect(() => player.stop, [player]);
  useEffect(() => { if (isMissing) player.stop(); }, [player, isMissing]);

  return (
    <View>
      {songs.map((song) => {
        const title = song.fileName.replace(/\.\w+$/, '');
        const isCurrent = song.url === url;
        const isSongPlaying = isCurrent && isPlaying;
        return (
          <View key={song.fileName} style={[styles.song, isCurrent && styles.current]}>
            <View style={styles.row}>
              <SongCover
                design={designFor(song.fileName)}
                label={`${isSongPlaying ? 'Pause' : 'Play'} ${title}`}
                isPlaying={isSongPlaying}
                onPress={() => player.toggle(song.url)}
              />
              <Text color={isCurrent ? 'strong' : 'foreground'} numberOfLines={1} style={styles.title}>{title}</Text>
              <IconButton icon={IconName.Trash} label={`Delete ${title}`} onPress={() => onDelete(song.fileName)} />
            </View>
            {isCurrent && hasFailed && <Text color="danger" style={styles.problem}>Can’t play this file</Text>}
            {isCurrent && !hasFailed && (
              <View style={styles.position}>
                <input
                  type="range"
                  aria-label={`Position in ${title}`}
                  min={0}
                  max={duration}
                  step="any"
                  value={time}
                  onChange={({ target }) => player.seek(target.valueAsNumber)}
                  style={{ flex: 1, minWidth: 0, accentColor: colors.muted }}
                />
                <Text variant={TextVariant.Number} color="muted">
                  {`${formatTime(time)} / ${formatTime(duration)}`}
                </Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  song: { borderRadius: radius.medium },
  current: { backgroundColor: colors.hover },
  row: {
    height: 38, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingLeft: space.sm, paddingRight: space.xs,
  },
  title: { flex: 1 },
  position: {
    flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingLeft: 50, paddingRight: space.md, paddingBottom: space.sm,
  },
  problem: { paddingLeft: 50, paddingBottom: space.sm },
});

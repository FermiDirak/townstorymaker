import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { popularSongs, type PopularSong } from '../../../bridge/popularSongs';
import {
  Button, IconName, Text, TextVariant, colors, radius, space, useHover,
} from '../design-system';
import studioBridge from '../studioBridge';
import { SongCover } from './SongCover';

interface PopularSongsProps {
  onOpen: (url: string) => void;
}

interface PopularSongRowProps extends PopularSongsProps {
  song: PopularSong;
  design: number;
  isCopied: boolean;
  onCopy: () => void;
}

function PopularSongRow({
  song, design, isCopied, onOpen, onCopy,
}: PopularSongRowProps) {
  const { isHovered, hoverHandlers } = useHover();
  const [thumbnail, setThumbnail] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    void studioBridge.music.loadThumbnail(song.url).then((picture) => {
      if (isCurrent) setThumbnail(picture);
    });
    return () => { isCurrent = false; };
  }, [song.url]);

  return (
    <View {...hoverHandlers} style={[styles.song, isHovered && styles.hovered]}>
      <View style={styles.row}>
        <SongCover
          design={design}
          thumbnail={thumbnail}
          isWide
          label={`Listen to ${song.title} on YouTube`}
          onPress={() => onOpen(song.url)}
        />
        <View style={styles.name}>
          <Text color="strong" numberOfLines={1}>{song.title}</Text>
          <View style={styles.details}>
            <Text variant={TextVariant.Caption} color="subtle" numberOfLines={1}>
              {`${song.artist} · ${song.length}`}
            </Text>
            <Text
              role="link"
              variant={TextVariant.Mono}
              color="scriptHeading"
              numberOfLines={1}
              selectable
              onPress={() => onOpen(song.url)}
              style={styles.link}
            >
              {song.url}
            </Text>
          </View>
        </View>
        <Button
          label={isCopied ? 'Copied' : 'Copy link'}
          description={`${isCopied ? 'Copied' : 'Copy'} the link to ${song.title}`}
          icon={isCopied ? IconName.Check : IconName.Copy}
          isPrimary={isHovered}
          onPress={onCopy}
        />
      </View>
    </View>
  );
}

export function PopularSongs({ onOpen }: PopularSongsProps) {
  const [copiedURL, setCopiedURL] = useState<string | null>(null);

  const copy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedURL(url);
  };

  return (
    <View style={styles.list}>
      {popularSongs.map((song, index) => (
        <PopularSongRow
          key={song.url}
          song={song}
          design={index}
          isCopied={song.url === copiedURL}
          onOpen={onOpen}
          onCopy={() => void copy(song.url)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginHorizontal: -space.sm },
  song: { borderRadius: radius.medium },
  hovered: { backgroundColor: colors.hover },
  row: {
    height: 42, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.sm,
  },
  name: { flex: 1, minWidth: 0 },
  details: { flexDirection: 'row', gap: space.sm },
  link: { flexShrink: 1 },
});

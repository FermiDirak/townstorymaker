import {
  Image, Pressable, StyleSheet, View,
} from 'react-native';
import type { Asset } from '../assets/AssetGallery';
import {
  Icon, IconName, Text, TextVariant, colors, radius, space, useHover,
} from '../design-system';

function AssetPicture({ asset }: { asset: Asset }) {
  if (asset.thumbnailURL) return <Image source={{ uri: asset.thumbnailURL }} style={styles.picture} />;
  if (asset.error) return <Icon name={IconName.Warning} color="danger" size={22} />;
  return <Icon name={IconName.Sound} color="muted" size={28} />;
}

interface AssetCardProps {
  asset: Asset;
  isSelected: boolean;
  onPress: () => void;
}

export function AssetCard({ asset, isSelected, onPress }: AssetCardProps) {
  const { isHovered, hoverHandlers } = useHover();
  return (
    <Pressable
      role="button"
      aria-label={asset.title}
      aria-pressed={isSelected}
      onPress={onPress}
      {...hoverHandlers}
      style={styles.card}
    >
      <View style={[styles.thumbnail, isHovered && styles.hovered, isSelected && styles.selected]}>
        <AssetPicture asset={asset} />
        {asset.isExample && (
          <View style={styles.pill}>
            <Text variant={TextVariant.Caption} color="strong">example</Text>
          </View>
        )}
      </View>
      <Text color={isSelected ? 'strong' : 'muted'} numberOfLines={1} style={styles.name}>{asset.title}</Text>
    </Pressable>
  );
}

const CARD_WIDTH = 132;

const styles = StyleSheet.create({
  card: { width: CARD_WIDTH, gap: space.xs },
  thumbnail: {
    width: CARD_WIDTH,
    height: CARD_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: radius.medium,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.card,
  },
  pill: {
    position: 'absolute',
    right: space.xs,
    bottom: space.xs,
    paddingHorizontal: space.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.pill,
  },
  picture: { width: '100%', height: '100%' },
  hovered: { borderColor: colors.secondaryHover },
  selected: { borderColor: colors.accent },
  name: { paddingHorizontal: 2 },
});

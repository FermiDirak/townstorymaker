import {
  useEffect, useRef, useState, type ComponentRef,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { faces, poses, type FaceName, type PoseName } from '../../../../../shared/catalog';
import {
  Text, TextVariant, colors, space,
} from '../design-system';
import type AssetGallery from '../assets/AssetGallery';
import { AssetKind, type Asset } from '../assets/AssetGallery';
import AssetTurntable from '../assets/AssetTurntable';
import { TabBar } from './TabBar';

interface AssetPreviewProps {
  gallery: AssetGallery;
  asset: Asset;
}

function tabsFor<T extends string>(names: Record<T, string>): { id: T; label: string }[] {
  return (Object.keys(names) as T[]).map((id) => ({
    id, label: id.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`),
  }));
}

export function AssetPreview({ gallery, asset }: AssetPreviewProps) {
  const screen = useRef<ComponentRef<typeof View>>(null);
  const [turntable, setTurntable] = useState<AssetTurntable | null>(null);
  const shownAssetId = useRef<string | null>(null);
  const [pose, setPose] = useState<PoseName>('stand');
  const [face, setFace] = useState<FaceName>('neutral');
  const { assetId, make, kind } = asset;
  const isCharacter = kind === AssetKind.Character;

  useEffect(() => {
    const created = new AssetTurntable(screen.current as unknown as HTMLElement);
    setTurntable(created);
    return () => {
      created.dispose();
      shownAssetId.current = null;
    };
  }, []);

  useEffect(() => {
    if (!turntable || !make) return undefined;
    let isCurrent = true;
    const show = async () => {
      const scene = await gallery.buildScene(make, isCharacter ? { pose, face } : undefined);
      if (!isCurrent || !scene) {
        scene?.dispose();
        return;
      }
      turntable.show(scene, shownAssetId.current === assetId);
      shownAssetId.current = assetId;
    };
    show().catch(() => {});
    return () => { isCurrent = false; };
  }, [turntable, gallery, assetId, make, isCharacter, pose, face]);

  return (
    <View style={styles.preview}>
      <View ref={screen} style={styles.screen} />
      <Text variant={TextVariant.Caption} color="subtle" style={styles.hint}>
        Drag to turn · Scroll to zoom · WASD, Q, E to move · R to reset
      </Text>
      {isCharacter && (
        <View style={styles.acting}>
          <Text variant={TextVariant.Caption} color="subtle">Pose</Text>
          <TabBar tabs={tabsFor(poses)} selectedId={pose} onSelect={setPose} />
          <Text variant={TextVariant.Caption} color="subtle">Face</Text>
          <TabBar tabs={tabsFor(faces)} selectedId={face} onSelect={setFace} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  preview: { gap: space.md },
  screen: { width: '100%', aspectRatio: 1, backgroundColor: colors.well },
  hint: { paddingHorizontal: space.md },
  acting: { gap: space.xs, paddingHorizontal: space.md },
});

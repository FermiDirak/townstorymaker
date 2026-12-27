import {
  useEffect, useRef, useState, type ComponentRef,
} from 'react';
import { StyleSheet, View } from 'react-native';
import usesComputerVoice from '../../../../../shared/usesComputerVoice';
import {
  Button, Icon, IconButton, IconName, Text, TextVariant, colors, radius, space,
} from '../design-system';
import type EpisodeStage from '../episode/EpisodeStage';

interface SoundTipsProps {
  stage: EpisodeStage;
  isFishMissing: boolean;
  hasSongs: boolean;
  onShowVoice: () => void;
  onShowMusic: () => void;
}

interface TipProps {
  icon: IconName;
  title: string;
  detail: string;
  buttonLabel: string;
  /** What the button does, for screen readers. */
  buttonDescription: string;
  onPress: () => void;
}

function Tip({
  icon, title, detail, buttonLabel, buttonDescription, onPress,
}: TipProps) {
  return (
    <View style={styles.tip}>
      <View style={styles.tipIcon}><Icon name={icon} color="warning" size={18} /></View>
      <View style={styles.tipText}>
        <Text variant={TextVariant.Reading} color="strong" style={styles.tipTitle}>{title}</Text>
        <Text color="muted">{detail}</Text>
      </View>
      <Button label={buttonLabel} description={buttonDescription} onPress={onPress} />
    </View>
  );
}

/** An (i) above the video while it has no music or uses the computer's voice. Click it to see how to fix that. */
export function SoundTips({
  stage: { script, episode }, isFishMissing, hasSongs, onShowVoice, onShowMusic,
}: SoundTipsProps) {
  const root = useRef<ComponentRef<typeof View>>(null);
  const [isOpen, setIsOpen] = useState(false);
  const needsVoice = usesComputerVoice(script, episode);
  const needsMusic = episode.music.length + episode.songs.length === 0;

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOutside = ({ target }: PointerEvent) => {
      if (!(root.current as unknown as HTMLElement | null)?.contains(target as Node)) setIsOpen(false);
    };
    const closeOnEscape = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('pointerdown', closeOutside);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('pointerdown', closeOutside);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  if (episode.shots.length === 0 || (!needsVoice && !needsMusic)) return null;
  return (
    // base.css makes the button glow until it's opened.
    <View ref={root} id={isOpen ? undefined : 'sound-tips'}>
      <IconButton
        icon={IconName.Info}
        label="Make your video sound better"
        isActive={isOpen}
        isWarning
        onPress={() => setIsOpen(!isOpen)}
      />
      {isOpen && (
        <View style={styles.tips}>
          <Text variant={TextVariant.Caption} color="subtle">Suggestions</Text>
          {needsVoice && (
            <Tip
              icon={IconName.Microphone}
              title="Improve voiceline quality"
              detail={isFishMissing ? 'Swap the robot voice for Fish Audio.' : 'Ask your agent to use Fish Audio.'}
              buttonLabel={isFishMissing ? 'Set up' : 'Open'}
              buttonDescription={isFishMissing ? 'Set up Fish Audio' : 'Open Voice'}
              onPress={onShowVoice}
            />
          )}
          {needsMusic && (
            <Tip
              icon={IconName.Music}
              title="Add background music"
              detail={hasSongs ? 'Ask your agent to add music.' : 'Put a song behind your story.'}
              buttonLabel={hasSongs ? 'Open' : 'Add'}
              buttonDescription={hasSongs ? 'Open Music' : 'Add music'}
              onPress={onShowMusic}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tips: {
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
  tip: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  tipIcon: {
    width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radius.medium, backgroundColor: colors.hover,
  },
  tipText: { flex: 1, minWidth: 0 },
  tipTitle: { fontWeight: '600' },
});

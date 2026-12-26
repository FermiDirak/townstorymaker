import {
  useCallback, useEffect, useRef, useState, type ReactNode,
} from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { FishStatus, NARRATOR_VOICE, fishLinks } from '../../../bridge/fishVoice';
import {
  Button, Text, TextVariant, colors, radius, space,
} from '../design-system';
import studioBridge from '../studioBridge';
import { CopyBox } from './CopyBox';
import { recordVoicePrompt } from './prompts';

const { voice } = studioBridge;

enum Setup {
  Installing = 'installing',
  SigningIn = 'signingIn',
}

const COMPUTER = navigator.userAgent.includes('Mac') ? 'Mac' : 'computer';

interface SectionText {
  title: string;
  detail: string;
}

const STATUS_TEXT: Record<FishStatus, string> = {
  [FishStatus.Ready]: 'Connected. Your agent can record with it.',
  [FishStatus.NotInstalled]: 'Not set up yet. This installs Fish Audio’s tool, then opens your browser to sign in or make an account.',
  [FishStatus.SignedOut]: 'Not signed in yet. Signing in happens in your browser.',
  [FishStatus.Unreachable]: 'Can’t reach Fish Audio. Check your internet connection, then try again.',
};

const SETUP_TEXT: Record<Setup, string> = {
  [Setup.Installing]: 'Installing…',
  [Setup.SigningIn]: 'Finish in your browser: sign in, then approve “Fish Audio CLI”. Come back here when you’re done.',
};

function Section({ title, detail, children }: SectionText & { children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View>
        <Text variant={TextVariant.Script} color="strong">{title}</Text>
        <Text color="muted">{detail}</Text>
      </View>
      {children}
    </View>
  );
}

export function VoicePage({ folder }: { folder: string }) {
  const [status, setStatus] = useState<FishStatus | null>(null);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const attempt = useRef(0);

  const check = useCallback(async () => {
    const latest = await voice.checkFish();
    setStatus(latest);
    if (latest === FishStatus.Ready) setProblem(null);
  }, []);

  useEffect(() => {
    const checkNow = () => void check();
    checkNow();
    window.addEventListener('focus', checkNow);
    return () => window.removeEventListener('focus', checkNow);
  }, [check]);

  const setUp = async () => {
    attempt.current += 1;
    const current = attempt.current;
    let latest = status;
    setProblem(null);
    if (latest === FishStatus.NotInstalled) {
      setSetup(Setup.Installing);
      latest = await voice.installFish();
      setStatus(latest);
      if (latest === FishStatus.NotInstalled) setProblem('That didn’t work. Check your internet connection, then try again.');
    }
    if (latest === FishStatus.SignedOut) {
      setSetup(Setup.SigningIn);
      latest = await voice.signInToFish();
      // Trying again starts a new sign-in, which ends this one.
      if (current !== attempt.current) return;
      setStatus(latest);
      if (latest === FishStatus.SignedOut) setProblem('You’re not signed in yet. Try again when you’re ready.');
    }
    setSetup(null);
  };

  const isReady = status === FishStatus.Ready;
  const isSigningIn = !isReady && setup === Setup.SigningIn;
  let statusText = status ? STATUS_TEXT[status] : 'Checking…';
  if (setup && !isReady) statusText = SETUP_TEXT[setup];

  let action: ReactNode = null;
  if (isSigningIn) action = <Button label="Open the browser again" onPress={() => void setUp()} />;
  else if (setup === null && status === FishStatus.NotInstalled) {
    action = <Button label="Set up Fish Audio" isPrimary onPress={() => void setUp()} />;
  } else if (setup === null && status === FishStatus.SignedOut) {
    action = <Button label="Sign in" isPrimary onPress={() => void setUp()} />;
  } else if (status === FishStatus.Unreachable) action = <Button label="Try again" onPress={() => void check()} />;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View>
        <Text variant={TextVariant.Display} color="strong">Voice</Text>
        <Text color="muted">Your agent voices the script with one of these.</Text>
      </View>
      <View style={styles.options}>
        <View style={[styles.option, isReady && styles.ready]}>
          <View>
            <Text variant={TextVariant.Script} color={isReady ? 'onSuccess' : 'strong'}>Fish Audio</Text>
            <Text color={isReady ? 'onSuccess' : 'foreground'}>
              What professional-quality “In this town” shorts use. You pay Fish Audio directly, usually a few cents a video.
            </Text>
          </View>
          <Text role="status" color={isReady ? 'onSuccess' : 'muted'}>{statusText}</Text>
          {problem && !setup && <Text color="danger">{problem}</Text>}
          <View style={styles.buttons}>
            {action}
            {isReady && <Button label="Add credit" onPress={() => voice.openLink(fishLinks.credit)} />}
          </View>
        </View>
        <View style={styles.option}>
          <View>
            <Text variant={TextVariant.Script} color="strong">{`Your ${COMPUTER}’s built-in voice`}</Text>
            <Text>The fallback when Fish Audio isn’t set up. It’s free and works right away, but sounds robotic.</Text>
          </View>
        </View>
      </View>
      <Section title="Narrator voice" detail="The Fish Audio voice your agent uses for the narrator, unless you ask for another.">
        <Text variant={TextVariant.Mono} color="muted" selectable>{NARRATOR_VOICE.url}</Text>
        <View style={styles.buttons}>
          <Button label="Listen to it" onPress={() => voice.openLink(NARRATOR_VOICE.url)} />
          <Button label="Browse other voices" onPress={() => voice.openLink(fishLinks.voices)} />
        </View>
      </Section>
      {isReady && (
        <Section title="Record with Fish Audio" detail="Paste this into the agent that’s making your video. It has to be an app on this computer: a chat website can’t reach your project.">
          <CopyBox text={recordVoicePrompt(folder)} />
        </Section>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  content: {
    width: '100%', maxWidth: 688, alignSelf: 'center', gap: 32, paddingHorizontal: space.xl, paddingVertical: 40,
  },
  options: { gap: space.md },
  option: {
    gap: space.md, padding: space.lg, borderRadius: radius.medium, backgroundColor: colors.card,
  },
  ready: { backgroundColor: colors.success },
  section: { gap: space.md },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { agentApps, type AgentApp, type AgentTip } from '../../../bridge/agentApps';
import {
  Text, TextVariant, colors, radius, space,
} from '../design-system';
import { Link } from './Link';
import { NumberedList } from './NumberedList';
import { TabBox } from './TabBox';

interface AgentTabsProps {
  selected: AgentApp;
  onSelect: (app: AgentApp) => void;
  children: ReactNode;
}

/** A box with a tab for each coding agent, and something about the selected one inside. */
export function AgentTabs({ selected, onSelect, children }: AgentTabsProps) {
  return (
    <TabBox label="Coding agent" tabs={agentApps} selected={selected} onSelect={onSelect}>{children}</TabBox>
  );
}

function Tip({ tip }: { tip: AgentTip }) {
  const isOver = tip.lastDay !== undefined && new Date() > new Date(`${tip.lastDay}T23:59:59`);
  if (isOver) return null;
  return (
    <View style={styles.tip}>
      <Text variant={TextVariant.Script} color="strong" style={styles.tipTitle}>{tip.title}</Text>
      <Text variant={TextVariant.Reading} color="strong">{tip.text}</Text>
      {tip.link && <View style={styles.tipLink}><Link label={tip.link.label} url={tip.link.url} /></View>}
    </View>
  );
}

export function AgentSetup({ app }: { app: AgentApp }) {
  return (
    <>
      <Text variant={TextVariant.Reading}>{app.summary}</Text>
      {app.tip && <Tip tip={app.tip} />}
      <NumberedList
        items={[<Link key="install" label={app.installStep} url={app.url} />, ...app.setupSteps]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  tip: {
    paddingVertical: space.md, paddingHorizontal: space.lg, borderRadius: radius.small, borderWidth: 1, borderColor: colors.accent, backgroundColor: `${colors.accent}33`,
  },
  tipTitle: { marginBottom: space.xs, fontWeight: '600' },
  tipLink: { flexDirection: 'row', marginTop: space.xs },
});

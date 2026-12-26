import { useState } from 'react';
import { Text, TextVariant } from '../design-system';
import { CopyBox } from './CopyBox';
import { TabBox } from './TabBox';
import type { Fix } from './prompts';

/** A tab for each thing that might be wrong: how to spot it, and what to send the agent. */
export function PromptTabs({ label, fixes }: { label: string; fixes: Fix[] }) {
  const [fix, setFix] = useState(fixes[0]);
  return (
    <TabBox label={label} tabs={fixes} selected={fix} onSelect={setFix}>
      <Text variant={TextVariant.Reading}>{fix.explanation}</Text>
      <CopyBox text={fix.message} />
    </TabBox>
  );
}

import { View } from 'react-native';
import type { AgentApp } from '../../../bridge/agentApps';
import { Text, TextVariant } from '../design-system';
import { AgentTabs } from './AgentTabs';
import { NumberedList } from './NumberedList';
import { TickTask } from './TickTask';
import { Task } from './useTicks';

interface OpenProjectTaskProps {
  folder: string;
  app: AgentApp;
  onChooseApp: (app: AgentApp) => void;
}

/** Getting the coding agent into the project, where one chat makes the whole video. */
export function OpenProjectTask({ folder, app, onChooseApp }: OpenProjectTaskProps) {
  return (
    <TickTask
      task={Task.Open}
      title="Open this project in your AI agent"
      detail="Use the app you set up in step 1. You’ll make your whole video in one chat there, from the first idea to the last change. If it asks to use this project, say yes."
    >
      <AgentTabs selected={app} onSelect={onChooseApp}>
        <NumberedList items={app.projectSteps} />
        <View>
          <Text color="subtle">Your project’s folder</Text>
          <Text variant={TextVariant.Mono} color="strong" selectable>{folder}</Text>
        </View>
      </AgentTabs>
    </TickTask>
  );
}

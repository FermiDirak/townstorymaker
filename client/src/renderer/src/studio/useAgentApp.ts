import { useState } from 'react';
import { agentApps, type AgentApp } from '../../../bridge/agentApps';

const KEY = 'setup.agentApp';

/** The coding agent the user picked, remembered for every project. */
export default function useAgentApp() {
  const [app, setApp] = useState(() => (
    agentApps.find(({ name }) => name === localStorage.getItem(KEY)) ?? agentApps[0]
  ));
  const chooseApp = (chosen: AgentApp) => {
    localStorage.setItem(KEY, chosen.name);
    setApp(chosen);
  };
  return { app, chooseApp };
}

import { createContext, useContext, useReducer } from 'react';

/** Everything in the Instructions tab with a checkbox. */
export enum Task {
  Agent = 'agent',
  Music = 'music',
  Voices = 'voices',
  Open = 'open',
  Ideas = 'ideas',
  Script = 'script',
  Chat = 'chat',
  Send = 'send',
  Wait = 'wait',
  Watch = 'watch',
  Change = 'change',
  Export = 'export',
  Phone = 'phone',
  Caption = 'caption',
  Post = 'post',
}

/** Setup is the same for every project, so its ticks are remembered for the whole app. Every video starts the rest over. */
const SETUP_TASKS = [Task.Agent, Task.Music, Task.Voices];

interface Ticks {
  isTicked: (task: Task) => boolean;
  setTicked: (tasks: Task[], isTicked: boolean) => void;
}

/** Remembered checkboxes. Until the user changes one, it shows what the app can tell for itself. */
export default function useTicks(folder: string, detected: Task[]): Ticks {
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const keyFor = (task: Task) => (SETUP_TASKS.includes(task) ? `setup.${task}` : `tick.${task}.${folder}`);
  return {
    isTicked: (task) => {
      const saved = localStorage.getItem(keyFor(task));
      return saved === null ? detected.includes(task) : saved === 'true';
    },
    setTicked: (tasks, isTicked) => {
      tasks.forEach((task) => localStorage.setItem(keyFor(task), String(isTicked)));
      refresh();
    },
  };
}

export const TicksContext = createContext<Ticks>({ isTicked: () => false, setTicked: () => {} });

export function useTick(task: Task) {
  const { isTicked, setTicked } = useContext(TicksContext);
  return { isTicked: isTicked(task), toggle: () => setTicked([task], !isTicked(task)) };
}

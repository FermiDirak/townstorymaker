import { CopyBox } from './CopyBox';
import { TickTask } from './TickTask';
import { videoPrompt } from './prompts';
import { Task } from './useTicks';

/** Telling the agent to make the video, in the chat where they wrote the script. */
export function VideoStep({ folder }: { folder: string }) {
  return (
    <>
      <TickTask
        task={Task.Send}
        title="Tell your agent to make it"
        detail="Send this in the same chat. If you brought your own script, your agent asks you to paste it."
      >
        <CopyBox text={videoPrompt(folder)} isShort />
      </TickTask>
      <TickTask
        task={Task.Wait}
        title="Go eat something"
        detail="Your agent builds the town, the people and every scene. That takes a while, so keep both apps open. If it asks to use this project or run tsmaker, say yes. Your video plays here when it’s ready."
      />
    </>
  );
}

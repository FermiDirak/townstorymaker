import { AgentStatus } from '../bridge/bridge';

/** Agents go quiet for up to a minute while they think. After this, it has probably stopped. */
const QUIET_MS = 120_000;

/** The system can report a file a moment late, after the agent has already shown the video. */
const LATE_FILES_MS = 1000;

/** Whether the agent is still working on the video. The app can't see the chat, so it goes by files and commands. */
export default class AgentWork {
  status = AgentStatus.Idle;

  private hasShownVideo = false;

  private ignoreFilesUntil = 0;

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly onChange: () => void) {}

  /** The agent changed part of the video. */
  fileChanged(): void {
    if (Date.now() < this.ignoreFilesUntil) return;
    this.setStatus(this.hasShownVideo ? AgentStatus.Changing : AgentStatus.Polishing);
  }

  /** The agent ran a command. That alone isn't work, because it might just be answering a question. */
  commandRan(): void {
    if (this.status !== AgentStatus.Idle) this.setStatus(this.status);
  }

  /** The agent took the user to the video, so it's ready to watch. */
  videoShown(): void {
    this.hasShownVideo = true;
    this.stop();
  }

  /** Another project was opened. */
  reset(): void {
    this.hasShownVideo = false;
    this.stop();
  }

  private stop(): void {
    this.ignoreFilesUntil = Date.now() + LATE_FILES_MS;
    this.setStatus(AgentStatus.Idle);
  }

  private setStatus(status: AgentStatus): void {
    clearTimeout(this.timer);
    if (status !== AgentStatus.Idle) this.timer = setTimeout(() => this.setStatus(AgentStatus.Idle), QUIET_MS);
    if (status === this.status) return;
    this.status = status;
    this.onChange();
  }
}

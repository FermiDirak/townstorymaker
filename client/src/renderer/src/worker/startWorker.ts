import errorMessage from '../../../../../shared/errorMessage';
import type { WorkerJob, WorkerResult } from '../../../bridge/bridge';
import FrameRenderer from '../../../engine/FrameRenderer';
import EpisodeStage from '../episode/EpisodeStage';
import studioBridge from '../studioBridge';
import alignVoice from './alignVoice';
import checkEpisode, { shotFaceProblems } from './checkEpisode';
import exportVideo from './exportVideo';
import takePicture from './takePicture';

function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

async function runTask({ task }: WorkerJob, stage: EpisodeStage): Promise<WorkerResult> {
  const { worker } = studioBridge;
  switch (task.type) {
    case 'look': {
      const png = await takePicture(stage, task);
      const problems = task.shotId ? await shotFaceProblems(stage, task.shotId) : [];
      return { type: 'look', png, warnings: problems.map((problem) => `Warning: ${problem}.`) };
    }
    case 'align':
      return { type: 'align', voice: await alignVoice(stage, task.files) };
    case 'check': {
      const { errors, warnings } = await checkEpisode(stage);
      const { shots, duration } = stage.timeline;
      const summary = errors.length + warnings.length === 0
        ? 'No problems.'
        : `${plural(errors.length, 'error')}, ${plural(warnings.length, 'warning')}.`;
      return {
        type: 'check',
        lines: [
          ...errors.map((error) => `Error: ${error}`),
          ...warnings.map((warning) => `Warning: ${warning}`),
          `${summary} ${plural(shots.length, 'shot')}, ${duration.toFixed(1)} seconds.`,
        ],
        isSuccess: errors.length === 0,
      };
    }
    case 'render': {
      const { errors, sounds } = await checkEpisode(stage);
      if (errors.length > 0) throw new Error(['Fix these before rendering:', ...errors].join('\n'));
      await exportVideo(stage, sounds, { onProgress: worker.reportProgress, write: worker.write });
      return { type: 'render', seconds: stage.timeline.duration, isVoiced: stage.timeline.isFullyVoiced };
    }
  }
}

async function handle(job: WorkerJob): Promise<void> {
  let stage: EpisodeStage | null = null;
  try {
    await FrameRenderer.loadFont();
    stage = new EpisodeStage(job.snapshot);
    studioBridge.worker.reply(job.jobId, { result: await runTask(job, stage) });
  } catch (error) {
    studioBridge.worker.reply(job.jobId, { error: errorMessage(error) });
  } finally {
    stage?.dispose();
  }
}

export default function startWorker(): void {
  studioBridge.worker.onJob((job) => void handle(job));
  studioBridge.worker.start();
}

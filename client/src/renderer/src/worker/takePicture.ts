import { findCue } from '../../../../../shared/Timeline';
import FrameRenderer from '../../../engine/FrameRenderer';
import type EpisodeStage from '../episode/EpisodeStage';

const SINGLE_WIDTH = 540;
const STRIP_WIDTH = 360;
const SHEET_WIDTH = 216;
const SHEET_COLUMNS = 6;
const LABEL_HEIGHT = 22;
const GAP = 6;

interface Picture {
  shotId: string;
  time: number;
  label: string;
}

interface PictureOptions {
  shotId: string | null;
  at: string | null;
  isStrip: boolean;
}

function picturesFor(stage: EpisodeStage, { shotId, at, isStrip }: PictureOptions): Picture[] {
  const { shots } = stage.timeline;
  if (shotId === null) {
    return shots.map((shot, index) => ({
      shotId: shot.shotId, time: (shot.end - shot.start) / 2, label: `${index + 1} ${shot.shotId}`,
    }));
  }
  const shot = shots.find((candidate) => candidate.shotId === shotId)!;
  const duration = shot.end - shot.start;
  if (isStrip) {
    return [0.03, 0.5, 0.97].map((fraction) => ({
      shotId, time: duration * fraction, label: `${(duration * fraction).toFixed(2)}s`,
    }));
  }
  return [{ shotId, time: at === null ? duration / 2 : findCue(shot, at).start - shot.start + 0.05, label: '' }];
}

async function drawPicture(
  stage: EpisodeStage, renderer: FrameRenderer, { shotId, time }: Picture,
): Promise<string | null> {
  try {
    renderer.draw(await stage.scene(shotId), time);
    return null;
  } catch (error) {
    renderer.clear();
    return stage.isMissing(shotId) ? 'missing' : stage.describeError(shotId, error);
  }
}

export default async function takePicture(
  stage: EpisodeStage, options: PictureOptions,
): Promise<Uint8Array> {
  const pictures = picturesFor(stage, options);
  if (pictures.length === 0) throw new Error('This episode has no shots yet. Add them to episode.json.');
  const isSheet = options.shotId === null;
  const isSingle = pictures.length === 1 && !isSheet;
  const stripWidth = isSheet ? SHEET_WIDTH : STRIP_WIDTH;
  const width = isSingle ? SINGLE_WIDTH : stripWidth;
  const height = Math.round((width * 16) / 9);
  const columns = Math.min(pictures.length, SHEET_COLUMNS);
  const rowHeight = height + (isSingle ? 0 : LABEL_HEIGHT);
  const canvas = document.createElement('canvas');
  canvas.width = columns * width + (columns - 1) * GAP;
  canvas.height = Math.ceil(pictures.length / columns) * rowHeight;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#23272e';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.font = '600 13px sans-serif';
  context.textBaseline = 'middle';
  const renderer = new FrameRenderer(width, height);
  for (const [index, picture] of pictures.entries()) {
    const problem = await drawPicture(stage, renderer, picture);
    if (problem !== null && !isSheet) {
      throw new Error(problem === 'missing' ? `No code yet for ${picture.shotId}. Add shots/${picture.shotId}.ts.` : problem);
    }
    const x = (index % columns) * (width + GAP);
    const y = Math.floor(index / columns) * rowHeight;
    context.drawImage(renderer.canvas, x, y);
    context.fillStyle = problem ? '#e05561' : '#d7dae0';
    const label = problem === null || problem === 'missing' ? problem : 'error';
    context.fillText(label ? `${picture.label} (${label})` : picture.label, x + 6, y + height + LABEL_HEIGHT / 2, width - 12);
  }
  renderer.dispose();
  const png = await new Promise<Blob>((resolve) => { canvas.toBlob((blob) => resolve(blob!), 'image/png'); });
  return new Uint8Array(await png.arrayBuffer());
}

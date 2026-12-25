import type { TimelineShot } from '../../../shared/Timeline';

export const CAPTION_BAND = { top: 0.655, bottom: 0.745 };

const FONT_RATIO = 0.13;
const LINGER_SECONDS = 0.25;

export function captionAt(shot: TimelineShot, time: number): string | null {
  const index = shot.words.findLastIndex(({ start }) => start <= time);
  if (index === -1) return null;
  const { text, end } = shot.words[index];
  const next = shot.words[index + 1];
  if (time > end + LINGER_SECONDS && (!next || next.start - end > LINGER_SECONDS * 2)) return null;
  return text.replace(/[“”"]/g, '').replace(/[.,;:]+$/, '');
}

export default function drawCaption(
  context: CanvasRenderingContext2D,
  text: string,
  width: number,
  height: number,
): void {
  let size = width * FONT_RATIO;
  context.font = `900 ${size}px Nunito`;
  size = Math.min(size, (size * width * 0.86) / context.measureText(text).width);
  context.font = `900 ${size}px Nunito`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineJoin = 'round';
  context.lineWidth = size * 0.24;
  context.strokeStyle = '#14151a';
  context.fillStyle = '#ffd93b';
  const y = ((CAPTION_BAND.top + CAPTION_BAND.bottom) / 2) * height;
  context.strokeText(text, width / 2, y);
  context.fillText(text, width / 2, y);
}

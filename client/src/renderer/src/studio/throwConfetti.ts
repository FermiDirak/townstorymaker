const COLORS = ['#98c379', '#61afef', '#e5c07b', '#e06c75', '#c678dd', '#f8fafd'];
const PIECE_COUNT = 36;

const between = (low: number, high: number) => low + Math.random() * (high - low);

function throwPiece(layer: HTMLElement): Promise<unknown> {
  const piece = document.createElement('div');
  const width = between(5, 9);
  Object.assign(piece.style, {
    position: 'absolute',
    width: `${width}px`,
    height: `${width * between(0.4, 1)}px`,
    borderRadius: '1px',
    background: COLORS[Math.floor(Math.random() * COLORS.length)],
  });
  layer.append(piece);
  // Mostly up and to the right, because the checkboxes are on the left.
  const x = between(-70, 170);
  const top = between(-130, -30);
  const turn = between(-540, 540);
  return piece.animate([
    { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 1, easing: 'cubic-bezier(0.1, 0.7, 0.4, 1)' },
    {
      transform: `translate(${x * 0.7}px, ${top}px) rotate(${turn * 0.5}deg)`, opacity: 1, offset: 0.35, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)',
    },
    { transform: `translate(${x}px, ${top + between(140, 240)}px) rotate(${turn}deg)`, opacity: 0 },
  ], { duration: between(900, 1500), fill: 'forwards' }).finished;
}

/** Bursts out of the middle of an element, over the whole window. */
export default function throwConfetti(source: HTMLElement): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const {
    left, top, width, height,
  } = source.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.ariaHidden = 'true';
  layer.dataset.confetti = '';
  Object.assign(layer.style, {
    position: 'fixed', left: `${left + width / 2}px`, top: `${top + height / 2}px`, zIndex: '1000', pointerEvents: 'none',
  });
  document.body.append(layer);
  void Promise.allSettled(Array.from({ length: PIECE_COUNT }, () => throwPiece(layer))).then(() => layer.remove());
}

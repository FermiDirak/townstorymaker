/** Calls draw with the seconds since the last frame, only while the element is on screen. */
export default function runWhileVisible(element: Element, draw: (seconds: number) => void): () => void {
  let frame = 0;
  let last = 0;
  const tick = (now: number) => {
    draw(Math.min(0.1, (now - last) / 1000));
    last = now;
    frame = requestAnimationFrame(tick);
  };
  const observer = new IntersectionObserver(([{ isIntersecting }]) => {
    cancelAnimationFrame(frame);
    if (!isIntersecting) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  });
  observer.observe(element);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}

export function prefersStillness(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

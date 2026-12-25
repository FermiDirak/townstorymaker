'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type LiveTown from '../town/LiveTown';
import type { Speech } from '../town/LiveTown';
import runWhileVisible, { prefersStillness } from './runWhileVisible';

/** The live street behind its children. Without WebGL, the sky and grass still show. */
export default function Town({ mood, children }: { mood: 'day' | 'night'; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [speech, setSpeech] = useState<Speech | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const element = box.current!;
    const cleanups: (() => void)[] = [];
    let isGone = false;

    const start = async () => {
      const { default: Live } = await import('../town/LiveTown');
      if (isGone) return;
      const town: LiveTown = await Live.open(canvas.current!, mood, setSpeech);
      if (isGone) {
        town.dispose();
        return;
      }
      const sizes = new ResizeObserver(() => town.resize(element.clientWidth, element.clientHeight));
      sizes.observe(element);
      town.resize(element.clientWidth, element.clientHeight);
      setIsOpen(true);
      cleanups.push(() => sizes.disconnect());
      if (!prefersStillness()) {
        const place = (event: PointerEvent): [number, number] => {
          const { left, top } = element.getBoundingClientRect();
          return [event.clientX - left, event.clientY - top];
        };
        const onMove = (event: PointerEvent) => {
          town.pointAt(...place(event));
          if (event.target === canvas.current) canvas.current!.style.cursor = town.personAt(...place(event)) ? 'pointer' : '';
        };
        const onClick = (event: MouseEvent) => {
          const person = town.personAt(...place(event as PointerEvent));
          if (person) town.poke(person);
        };
        window.addEventListener('pointermove', onMove);
        canvas.current!.addEventListener('click', onClick);
        cleanups.push(() => window.removeEventListener('pointermove', onMove), runWhileVisible(element, (seconds) => town.draw(seconds)));
      }
      cleanups.push(() => town.dispose());
    };

    // The second town waits until it's nearly on screen.
    const observer = new IntersectionObserver(([{ isIntersecting }]) => {
      if (!isIntersecting) return;
      observer.disconnect();
      start().catch((error) => console.warn('The live town could not start.', error));
    }, { rootMargin: '600px' });
    observer.observe(element);
    return () => {
      isGone = true;
      observer.disconnect();
      cleanups.forEach((clean) => clean());
    };
  }, [mood]);

  return (
    <div ref={box} className={`town town-${mood}`}>
      <canvas ref={canvas} aria-hidden="true" data-open={isOpen} />
      {speech && <p className="speech" aria-hidden="true" style={{ left: speech.x, top: speech.y }}>{speech.text}</p>}
      <div className="town-content">{children}</div>
    </div>
  );
}

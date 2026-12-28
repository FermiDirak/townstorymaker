import { useEffect } from 'react';
import type EpisodePlayer from '../episode/EpisodePlayer';

export default function usePlayerKeys(player: EpisodePlayer): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      // They're for whatever is open on top of the player.
      if (document.querySelector('dialog')) return;
      const actions: Record<string, () => void> = {
        ' ': () => player.toggle(),
        ArrowLeft: () => player.step(-1),
        ArrowRight: () => player.step(1),
      };
      if (!(event.key in actions)) return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat || event.key !== ' ') actions[event.key]();
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [player]);
}

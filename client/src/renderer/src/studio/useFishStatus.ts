import { useCallback, useEffect, useState } from 'react';
import type { FishStatus } from '../../../bridge/fishVoice';
import studioBridge from '../studioBridge';

export interface FishConnection {
  /** Null until the first check finishes. */
  status: FishStatus | null;
  setStatus: (status: FishStatus) => void;
  check: () => Promise<void>;
}

/** Whether Fish Audio is ready. Checks again when the user comes back to the window. */
export default function useFishStatus(): FishConnection {
  const [status, setStatus] = useState<FishStatus | null>(null);
  const check = useCallback(async () => setStatus(await studioBridge.voice.checkFish()), []);

  useEffect(() => {
    const checkNow = () => void check();
    checkNow();
    window.addEventListener('focus', checkNow);
    return () => window.removeEventListener('focus', checkNow);
  }, [check]);

  return { status, setStatus, check };
}

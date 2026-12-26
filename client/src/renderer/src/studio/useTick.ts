import { useState } from 'react';

/** A checkbox that's remembered. Until the user changes it, it shows what the app found. */
export default function useTick(key: string, isDetected = false) {
  const [saved, setSaved] = useState(() => localStorage.getItem(key));
  const isTicked = saved === null ? isDetected : saved === 'true';
  const toggle = () => {
    localStorage.setItem(key, String(!isTicked));
    setSaved(String(!isTicked));
  };
  return { isTicked, toggle };
}

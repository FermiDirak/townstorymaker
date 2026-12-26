'use client';

import { useState } from 'react';

interface CopyButtonProps {
  text: string;
  /** Tells apart several buttons on one page, for people using a screen reader. */
  label?: string;
}

export default function CopyButton({ text, label }: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };
  return (
    <button type="button" onClick={() => void copy()}>
      {isCopied ? 'Copied' : 'Copy'}
      {label && <span className="hidden"> {label}</span>}
    </button>
  );
}

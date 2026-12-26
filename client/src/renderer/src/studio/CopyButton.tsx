import { useEffect, useState } from 'react';
import { Button, IconName } from '../design-system';

const COPIED_MS = 2000;

interface CopyButtonProps {
  text: string;
  label?: string;
  isPrimary?: boolean;
}

export function CopyButton({ text, label = 'Copy', isPrimary = false }: CopyButtonProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const isCopied = copiedText === text;

  useEffect(() => {
    if (copiedText === null) return undefined;
    const timer = setTimeout(() => setCopiedText(null), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copiedText]);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopiedText(text);
  };

  return (
    <Button
      label={isCopied ? 'Copied' : label}
      icon={isCopied ? IconName.Check : IconName.Copy}
      isPrimary={isPrimary}
      onPress={() => void copy()}
    />
  );
}

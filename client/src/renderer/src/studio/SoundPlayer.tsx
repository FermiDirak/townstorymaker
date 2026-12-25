import { useEffect, useState } from 'react';

export function SoundPlayer({ url }: { url: string }) {
  const [playableURL, setPlayableURL] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    let blobURL: string | null = null;
    const load = async () => {
      const response = await fetch(url);
      if (!response.ok) return;
      const blob = await response.blob();
      if (!isCurrent) return;
      blobURL = URL.createObjectURL(blob);
      setPlayableURL(blobURL);
    };
    load().catch(() => {});
    return () => {
      isCurrent = false;
      if (blobURL) URL.revokeObjectURL(blobURL);
    };
  }, [url]);

  return <audio controls src={playableURL ?? undefined} style={{ width: '100%' }} />;
}

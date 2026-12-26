'use client';

import { useEffect, useRef } from 'react';

interface ClipProps {
  /** A file in `public/guides/clips/`, without its extension. */
  name: string;
  /** What happens in it, for people who can't see it. */
  alt: string;
  isWide?: boolean;
}

/** A short silent loop that plays while it's on screen. */
export default function Clip({ name, alt, isWide = false }: ClipProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const video = ref.current!;
    const observer = new IntersectionObserver(([{ isIntersecting }]) => {
      if (isIntersecting) void video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.25 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="clip"
      src={`/guides/clips/${name}.mp4`}
      poster={`/guides/clips/${name}.jpg`}
      width={isWide ? 960 : 540}
      height={isWide ? 540 : 960}
      role="img"
      aria-label={alt}
      preload="none"
      muted
      loop
      playsInline
    />
  );
}

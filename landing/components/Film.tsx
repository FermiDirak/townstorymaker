'use client';

import { useEffect, useRef, useState } from 'react';

interface FilmProps {
  name: string;
  title: string;
  isEager?: boolean;
}

/** Only one film has sound at a time. */
let silenceCurrent: (() => void) | null = null;

/** Plays silently while on screen. Clicking it starts it again with sound. */
export default function Film({ name, title, isEager = false }: FilmProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const isPausedByViewer = useRef(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current!;
    const silence = () => { video.muted = true; };
    isPausedByViewer.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const observer = new IntersectionObserver(([{ isIntersecting }]) => {
      if (!isIntersecting) video.pause();
      else if (!isPausedByViewer.current) void video.play().catch(() => {});
    }, { threshold: 0.35 });
    observer.observe(video);
    return () => {
      observer.disconnect();
      if (silenceCurrent === silence) silenceCurrent = null;
    };
  }, []);

  function toggleSound() {
    const video = ref.current!;
    if (!video.muted && !video.paused) {
      video.muted = true;
      return;
    }
    silenceCurrent?.();
    silenceCurrent = () => { video.muted = true; };
    if (video.muted) video.currentTime = 0;
    video.muted = false;
    isPausedByViewer.current = false;
    void video.play().catch(() => {});
  }

  function togglePlaying() {
    const video = ref.current!;
    isPausedByViewer.current = !video.paused;
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  }

  const hasSound = !isMuted && isPlaying;
  return (
    <div className="film">
      <video
        ref={ref}
        src={`/videos/${name}.mp4`}
        poster={`/videos/${name}.jpg`}
        preload={isEager ? 'auto' : 'none'}
        aria-label={title}
        muted
        loop
        playsInline
        onVolumeChange={(event) => setIsMuted(event.currentTarget.muted)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      <button type="button" className="film-surface" onClick={toggleSound} aria-label={hasSound ? `Mute ${title}` : `Play ${title} with sound`}>
        <span className="film-sound" data-on={hasSound}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
            {hasSound
              ? <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
              : <path d="m16.5 9.5 5 5m0-5-5 5" />}
          </svg>
          {!hasSound && <span>Sound on</span>}
        </span>
      </button>
      <button type="button" className="film-pause" onClick={togglePlaying} aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={isPlaying ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5v14l11-7z'} fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}

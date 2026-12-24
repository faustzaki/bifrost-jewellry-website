"use client";

import { useEffect, useRef, useState } from "react";
import { REDUCED } from "@/lib/motion";

/** Muted loop over a still of its first frame. Pauses off screen; can be paused by hand. */
export function HeroVideo({ children }: { children: React.ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const [shown, setShown] = useState(false);
  const [paused, setPaused] = useState(false);
  const byHand = useRef(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (matchMedia(REDUCED).matches || saveData) byHand.current = true;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) el.pause();
      else if (!byHand.current) el.play().catch(() => setPaused(true));
      else setPaused(true);
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  function toggle() {
    const el = video.current;
    if (!el) return;
    byHand.current = !el.paused;
    setPaused(byHand.current);
    if (byHand.current) el.pause();
    else el.play().catch(() => setPaused(true));
  }

  return (
    <>
      <div data-parallax="6" className="absolute inset-x-0 -top-[8%] h-[116%] max-lg:top-0 max-lg:h-full">
        {children}
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setShown(true)}
          className={`hero-media transition-opacity duration-700 ${shown ? "opacity-100" : "opacity-0"}`}
        >
          <source src="/video/hero.webm" type="video/webm" />
          <source src="/video/hero.mp4" type="video/mp4" />
        </video>
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={paused ? "Play background video" : "Pause background video"}
        className="absolute bottom-6 right-3 z-10 grid size-11 cursor-pointer place-items-center text-canvas/80 transition-colors duration-300 hover:text-canvas lg:bottom-10 lg:right-9"
      >
        <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 3h2.5v10H4zM9.5 3H12v10H9.5z" />}
        </svg>
      </button>
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

type NavigatorWithConnection = Navigator & {
  connection?: EventTarget & { saveData?: boolean };
};

export default function HeroMedia() {
  const backgroundRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [mediaAllowed, setMediaAllowed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const connection = (navigator as NavigatorWithConnection).connection;
    const updateMediaPreference = () => {
      setMediaAllowed(!motionPreference.matches && !connection?.saveData);
    };

    updateMediaPreference();
    motionPreference.addEventListener("change", updateMediaPreference);
    connection?.addEventListener("change", updateMediaPreference);

    return () => {
      motionPreference.removeEventListener("change", updateMediaPreference);
      connection?.removeEventListener("change", updateMediaPreference);
    };
  }, []);

  useEffect(() => {
    const target = backgroundRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isVisible && mediaAllowed) return;

    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
      setAudioPlaying(false);
    }
  }, [isVisible, mediaAllowed]);

  async function toggleAudio() {
    const audio = audioRef.current;
    if (!audio || !mediaAllowed) return;

    if (audio.paused) {
      setAudioError(false);
      try {
        await audio.play();
        setAudioPlaying(true);
      } catch {
        setAudioError(true);
      }
      return;
    }

    audio.pause();
    setAudioPlaying(false);
  }

  return (
    <>
      <div
        ref={backgroundRef}
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden bg-emerald-950 [background-image:radial-gradient(circle_at_20%_20%,#fef3c7_0,transparent_25%),radial-gradient(circle_at_80%_70%,#6ee7b7_0,transparent_30%)]"
      >
        {mediaAllowed && isVisible ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster="/tawaf-poster.jpg"
            className="absolute inset-0 h-full w-full object-cover"
          >
            <source src="/tawaf.mp4" type="video/mp4" />
          </video>
        ) : null}
        <div className="absolute inset-0 bg-emerald-950/65" />
      </div>
      {mediaAllowed ? (
        <audio
          ref={audioRef}
          src="/talbiyah.mp3"
          preload="none"
          onPlay={() => setAudioPlaying(true)}
          onPause={() => setAudioPlaying(false)}
          onError={() => setAudioError(true)}
        />
      ) : null}
      <div className="absolute right-5 bottom-5 z-20 flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={toggleAudio}
          disabled={!mediaAllowed}
          className="rounded-full border border-white/40 bg-emerald-950/90 px-4 py-2 text-sm font-bold text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-90"
        >
          {!mediaAllowed
            ? "তালবিয়া চালু নয়"
            : audioPlaying
              ? "তালবিয়া থামান"
              : "তালবিয়া শুনুন"}
        </button>
        {audioError ? (
          <p
            role="status"
            className="max-w-52 rounded bg-emerald-950 px-2 py-1 text-xs text-white"
          >
            অডিওটি এখন চালানো যাচ্ছে না।
          </p>
        ) : null}
      </div>
    </>
  );
}

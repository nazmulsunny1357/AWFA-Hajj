"use client";

import { useBookingSheetOpen } from "@/components/inquiry-form";
import { track } from "@/lib/analytics";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

const TALBIYAH_VOLUME = 0.5;

type NavigatorWithConnection = Navigator & {
  connection?: {
    saveData?: boolean;
  };
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function isSaveDataEnabled() {
  return (navigator as NavigatorWithConnection).connection?.saveData === true;
}

export default function TalbiyahPlayer({
  heroRef,
  audioAvailable,
}: {
  heroRef: RefObject<HTMLElement | null>;
  audioAvailable: boolean;
}) {
  const bookingOpen = useBookingSheetOpen();
  const [chatOpen, setChatOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const [notice, setNotice] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const currentVolumeRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const heroHeightRef = useRef(1);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHidden(document.visibilityState === "hidden");

    const hero = heroRef.current;
    if (!hero) return;

    const updateHeroHeight = () => {
      heroHeightRef.current = Math.max(1, hero.offsetHeight);
    };
    const resizeObserver = new ResizeObserver(updateHeroHeight);
    resizeObserver.observe(hero);
    updateHeroHeight();

    let scrollFrame = 0;
    const updateScrollProgress = () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        const progress = clamp(
          (heroHeightRef.current - hero.getBoundingClientRect().bottom) /
            heroHeightRef.current,
          0,
          1,
        );
        scrollProgressRef.current = progress;
        if (progress >= 1) setPlaying(false);
      });
    };
    const onVisibilityChange = () =>
      setHidden(document.visibilityState === "hidden");
    const onChatStateChange = (event: Event) => {
      const stateEvent = event as CustomEvent<boolean>;
      setChatOpen(stateEvent.detail === true);
    };

    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("awfa:chat-open-change", onChatStateChange);
    updateScrollProgress();

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("awfa:chat-open-change", onChatStateChange);
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
    };
  }, [heroRef]);

  const togglePlayback = useCallback(() => {
    track("talbiyah_toggled");
    setNotice("");
    if (playing) {
      setPlaying(false);
      return;
    }
    if (!audioAvailable) return;
    if (isSaveDataEnabled()) {
      setNotice("ডেটা সাশ্রয় চালু আছে। অডিও শুনতে ডেটা সাশ্রয় বন্ধ করুন।");
      return;
    }

    try {
      let context = contextRef.current;
      let audio = audioRef.current;
      if (!context || !audio) {
        context = new window.AudioContext();
        audio = new Audio("/talbiyah.mp3");
        audio.loop = true;
        audio.preload = "none";

        const source = context.createMediaElementSource(audio);
        const gain = context.createGain();
        gain.gain.value = 0;
        source.connect(gain);
        gain.connect(context.destination);
        contextRef.current = context;
        audioRef.current = audio;
        gainRef.current = gain;
      }

      const resume =
        context.state === "suspended" ? context.resume() : Promise.resolve();
      const playback = audio.play();
      setPlaying(true);

      void Promise.all([resume, playback])
        .then(() => setAudioReady(true))
        .catch((error: unknown) => {
          audio.pause();
          setPlaying(false);
          setNotice("তালবিয়া অডিও চালু করা যায়নি। আবার চেষ্টা করুন।");
          console.error("তালবিয়া অডিও চালু করা যায়নি।", error);
        });
    } catch (error) {
      setPlaying(false);
      setNotice("তালবিয়া অডিও চালু করা যায়নি। আবার চেষ্টা করুন।");
      console.error("তালবিয়া অডিও চালু করা যায়নি।", error);
    }
  }, [audioAvailable, playing]);

  useEffect(() => {
    if (!hidden && !chatOpen && !bookingOpen) return;

    if (playing) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPlaying(false);
    }
    currentVolumeRef.current = 0;
    const context = contextRef.current;
    const gain = gainRef.current;
    if (context && gain) {
      gain.gain.setValueAtTime(0, context.currentTime);
    }
    audioRef.current?.pause();
  }, [bookingOpen, chatOpen, hidden, playing]);

  useEffect(() => {
    if (!audioReady) return;

    let frame = 0;
    let previousTime = 0;
    const fade = (time: number) => {
      const audio = audioRef.current;
      const context = contextRef.current;
      const gain = gainRef.current;
      if (!audio || !context || !gain) return;

      const shouldPlay =
        playing &&
        !hidden &&
        !chatOpen &&
        !bookingOpen &&
        scrollProgressRef.current < 1;
      const target = shouldPlay
        ? TALBIYAH_VOLUME * (1 - scrollProgressRef.current)
        : 0;
      const elapsed = previousTime ? time - previousTime : 16;
      const change = (TALBIYAH_VOLUME * elapsed) / 1500;
      const current = currentVolumeRef.current;
      const next =
        current < target
          ? Math.min(target, current + change)
          : Math.max(target, current - change);

      currentVolumeRef.current = next;
      gain.gain.setValueAtTime(next, context.currentTime);
      previousTime = time;

      if (!shouldPlay && next <= 0.001) audio.pause();
      if (shouldPlay || next > 0.001) {
        frame = requestAnimationFrame(fade);
      }
    };

    frame = requestAnimationFrame(fade);
    return () => cancelAnimationFrame(frame);
  }, [audioReady, bookingOpen, chatOpen, hidden, playing]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      const context = contextRef.current;
      if (context && context.state !== "closed") {
        void context.close().catch((error: unknown) => {
          console.error("তালবিয়া অডিও বন্ধ করা যায়নি।", error);
        });
      }
    },
    [],
  );

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        aria-pressed={playing}
        aria-label={playing ? "তালবিয়া বন্ধ করুন" : "তালবিয়া শুনুন"}
        onClick={togglePlayback}
        disabled={!audioAvailable}
        className="talbiyah-attention inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-gold/70 bg-ivory px-5 py-3 text-base font-semibold text-night transition-colors hover:bg-[#fffaf0] disabled:cursor-not-allowed disabled:opacity-70"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5 text-gold"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        >
          {playing ? (
            <>
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13" />
            </>
          ) : (
            <>
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              <path d="m16 9 5 6m0-6-5 6" />
            </>
          )}
        </svg>
        {playing ? "তালবিয়া বন্ধ করুন" : "তালবিয়া শুনুন"}
      </button>
      {(notice || !audioAvailable) && (
        <p role="status" aria-live="polite" className="text-sm text-ivory">
          {notice || "তালবিয়া অডিও এখন উপলভ্য নয়।"}
        </p>
      )}
    </div>
  );
}

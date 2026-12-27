"use client";

import { loudnessAt, recorded } from "@/lib/recordings";
import { signals } from "@/stage/signals";
import { useEffect, useRef, useState } from "react";

/** Plays the narration that was recorded through a Pattie microphone. The patty says it. */
export function Listen() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) {
      return;
    }

    const level = () => loudnessAt(recorded, audio.current?.currentTime ?? 0);
    signals.voice = level;

    return () => {
      if (signals.voice === level) {
        signals.voice = null;
      }
    };
  }, [playing]);

  const toggle = async () => {
    if (!audio.current) {
      return;
    }

    if (playing) {
      audio.current.pause();
      audio.current.currentTime = 0;

      return;
    }

    await audio.current.play();
  };

  return (
    <>
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- the words are in the button's note */}
      <audio
        ref={audio}
        src={recorded.src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <button type="button" onClick={toggle} className="button bg-tomato text-cream">
        <svg viewBox="0 0 16 16" className="size-4 fill-current" aria-hidden="true">
          <path d={playing ? "M3 2h4v12H3zM9 2h4v12H9z" : "M4 1.5v13l10-6.5z"} />
        </svg>
        {playing ? "Stop" : "Hear this mic"}
      </button>
    </>
  );
}

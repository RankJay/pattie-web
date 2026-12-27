"use client";

import { loudnessAt, ramble } from "@/lib/recordings";
import { signals } from "@/stage/signals";
import { useEffect, useRef, useState } from "react";

const TOTAL_MS = ramble.seconds * 1000;

const BARS = 84;

/** The run in the reel: `interrupt()` on a Pattie 0.3.0 microphone, read back from its log. */
const RECORDED_RUN = 5120;

const bars = Array.from({ length: BARS }, (_, i) =>
  Math.max(0.08, loudnessAt(ramble, ((i + 0.5) / BARS) * ramble.seconds)),
);

const ms = new Intl.NumberFormat("en-US");

function ding() {
  const context = new AudioContext();

  for (const [frequency, loudness, length] of [
    [2093, 0.16, 1.4],
    [4210, 0.07, 0.8],
    [6320, 0.03, 0.4],
  ]) {
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(loudness, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + length);
    tone.connect(gain).connect(context.destination);
    tone.start();
    tone.stop(context.currentTime + length);
  }

  setTimeout(() => void context.close(), 1600);
}

export function Bell() {
  const audio = useRef<HTMLAudioElement>(null);
  const [talking, setTalking] = useState(false);
  const [heard, setHeard] = useState(RECORDED_RUN);
  const [yours, setYours] = useState(false);

  useEffect(() => {
    if (!talking) {
      return;
    }

    const level = () => loudnessAt(ramble, audio.current?.currentTime ?? 0);
    signals.voice = level;
    const timer = setInterval(() => setHeard((audio.current?.currentTime ?? 0) * 1000), 60);

    return () => {
      clearInterval(timer);

      if (signals.voice === level) {
        signals.voice = null;
      }
    };
  }, [talking]);

  const talk = async () => {
    if (audio.current) {
      audio.current.currentTime = 0;
      setYours(true);
      await audio.current.play();
    }
  };

  const ring = () => {
    signals.rungAt = performance.now();
    ding();

    if (talking && audio.current) {
      audio.current.pause();
      setHeard(audio.current.currentTime * 1000);
    }
  };

  const lit = Math.round((heard / TOTAL_MS) * BARS);

  return (
    <section
      data-scene="bell"
      data-pinned="0.5"
      className="bg-desk text-cream scene-tall-260 relative grid grid-cols-1"
    >
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- what it says does not matter, and it is described beside the button */}
      <audio
        ref={audio}
        src={ramble.src}
        preload="none"
        onPlay={() => setTalking(true)}
        onPause={() => setTalking(false)}
        onEnded={() => {
          setTalking(false);
          setHeard(TOTAL_MS);
        }}
      />
      <div className="layer-below short:[--coaster:30svh] [--coaster:min(41svh,62vw)]">
        <div className="short:top-[29svh] short:h-[22svh] absolute top-[47svh] left-1/2 h-[29svh] w-[min(27svh,42vw)] -translate-x-1/2 max-lg:top-[33svh] max-lg:h-[24svh]">
          <div data-driven className="room room-closes grain bg-tomato" />
          <div data-anchor className="absolute inset-0" />
        </div>
        <div
          data-driven
          className="beam absolute top-0 left-1/2 h-[46svh] w-[min(82rem,190vw)] -translate-x-1/2 max-lg:h-[33svh]"
        />
      </div>
      <div data-driven className="layer-above leaves">
        <h2
          data-driven
          className="after-beam text-desk absolute inset-x-0 top-[13svh] text-center max-lg:top-[11svh]"
        >
          <span className="block text-xl font-medium sm:text-2xl">Talk over it. It stops</span>
          <span className="display mt-1 block text-[clamp(3rem,8vw,7.5rem)]">
            mid-wo
            <span className="caret bg-tomato ml-1 inline-block h-[0.95em] w-[0.09em] translate-y-[0.14em]" />
            <span className="sr-only">rd</span>
          </span>
        </h2>
        <div data-driven className="after-beam container-x absolute inset-x-0 bottom-6 lg:bottom-8">
          <div className="flex items-end justify-between gap-6 max-lg:flex-col max-lg:items-start max-lg:gap-3">
            <div className="lg:w-60 xl:w-80">
              <p className="text-base leading-snug font-medium lg:text-lg">
                Your agent is walking someone through all fourteen of its features. Ring the bell.
                Pattie drops the rest and tells the model how much was heard.
              </p>
              <button
                type="button"
                onClick={talk}
                disabled={talking}
                className="button bg-cream text-ink mt-3 disabled:opacity-60 lg:mt-5"
              >
                {talking ? "Talking..." : "Let it talk"}
              </button>
            </div>
            <button
              type="button"
              onClick={ring}
              className="group grid cursor-pointer justify-items-center gap-1 rounded-3xl max-lg:absolute max-lg:-top-2 max-lg:right-5 max-lg:-translate-y-full lg:mr-[6vw]"
            >
              <span
                data-bell
                className="block h-[min(17svh,9rem)] w-[min(20svh,11rem)] max-lg:h-20 max-lg:w-24"
              />
              <span className="text-cream lg:text-cheese text-sm font-bold group-hover:underline">
                Ring the bell
              </span>
            </button>
          </div>
          <div
            className="short:hidden mt-4 flex h-14 items-center gap-[0.35%] lg:mt-6 lg:h-18"
            aria-hidden="true"
          >
            {bars.map((bar, i) => (
              <span
                // oxlint-disable-next-line react/no-array-index-key -- the bars never move
                key={i}
                className={
                  i < lit ? "bg-cream flex-1 rounded-full" : "bg-desk-light flex-1 rounded-full"
                }
                style={{ height: i < lit ? `${bar * 100}%` : "4px" }}
              />
            ))}
          </div>
          <p className="mt-2 flex flex-wrap justify-between gap-x-6 font-mono text-[13px]">
            <span>
              cut.heard_ms = {ms.format(Math.round(heard))} of {ms.format(TOTAL_MS)}
            </span>
            <span className="opacity-75">
              {yours
                ? "Your cut, played in this page"
                : "A real cut: interrupt() on Linux, Pattie 0.3.0"}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

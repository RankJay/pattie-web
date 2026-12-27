"use client";

import Image from "next/image";
import { useState } from "react";

const names =
  "Agent Guest Music Host Radio Alerts Lobby News Nova Echo Milo Iris Otto Juno Cleo Remy Intro Outro Jokes Rain Lo-fi Applause Studio Stage Sales Desk Scout Sage Basil Ziggy Pixel Bun".split(
    " ",
  );

/** Steady scatter: every flag falls its own way, the same on the server and in the browser. */
const scatter = (i: number, salt: number) => ((i * 7919 + salt * 104729) % 97) / 97;

export function ThirtyTwo() {
  const [closed, setClosed] = useState(false);

  return (
    <section className="bg-desk text-cream relative overflow-clip pb-24 lg:pb-32">
      <div className="container-x grid items-center gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        <div>
          <h2 className="big">One app. Thirty-two microphones.</h2>
          <p className="mt-6 max-w-sm text-lg leading-snug font-medium text-balance">
            Each has its own name. Close the app, or crash it, and every one of them is gone. Go on,
            close it.
          </p>
        </div>
        <div
          data-closed={closed ? "" : undefined}
          className="grain bg-tomato relative overflow-clip rounded-3xl shadow-[0_30px_80px_rgb(0_0_0/0.45)]"
        >
          <div className="bg-ink relative flex items-center justify-between px-3 py-2">
            <button
              type="button"
              onClick={() => setClosed(true)}
              disabled={closed}
              aria-label="Close the app"
              className="group grid size-11 cursor-pointer place-items-center"
            >
              <span className="bg-tomato group-hover:bg-cheese text-cream group-hover:text-ink grid size-6 place-items-center rounded-full text-sm leading-none font-bold transition-colors">
                ×
              </span>
            </button>
            <p className="display text-3xl tabular-nums" aria-live="polite">
              {closed ? 0 : names.length}
              <span className="sr-only"> microphones</span>
            </p>
            <span className="w-11" />
          </div>
          <ul
            className="relative grid grid-cols-4 gap-x-2 gap-y-3 p-4 sm:grid-cols-8 sm:gap-y-5 sm:p-6"
            aria-label="Microphones"
            aria-hidden={closed}
          >
            {names.map((name, i) => (
              <li
                key={name}
                className="flex flex-col items-center"
                style={{
                  "--wait": `${closed ? Math.round(scatter(i, 1) * 260) : i * 18}ms`,
                  "--drift": `${Math.round(scatter(i, 2) * 90 - 45)}px`,
                  "--roll": `${Math.round(scatter(i, 3) * 320 - 160)}deg`,
                }}
              >
                <span className="falling bg-cream text-ink relative z-1 mb-[-4%] px-1.5 py-0.5 text-[11px] font-bold">
                  {name}
                </span>
                <Image
                  src="/stage/burger.webp"
                  alt=""
                  width={160}
                  height={157}
                  sizes="96px"
                  className="vanishing w-full max-w-24"
                />
              </li>
            ))}
          </ul>
          {closed && (
            <div className="absolute inset-0 top-14 grid place-content-center justify-items-center gap-6">
              <p className="display text-[clamp(3rem,7vw,6rem)]">all gone</p>
              <button
                type="button"
                onClick={() => setClosed(false)}
                className="button bg-cream text-ink"
              >
                Open it again
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

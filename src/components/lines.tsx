"use client";

import { signals } from "@/stage/signals";
import { useState, type ReactNode } from "react";

const LONGEST_NAME = 18;

const devices = ["Built-in microphone", "USB headset"];

function DeviceList({ name }: { name: string }) {
  return (
    <div
      data-driven
      className="device-list text-ink w-full max-w-sm rounded-2xl bg-white p-3 shadow-2xl lg:p-4"
    >
      <p className="text-ink-soft text-[13px]">Input device</p>
      <ul className="mt-2 text-[15px]">
        {devices.map((device) => (
          <li key={device} className="flex items-center gap-3 px-2 py-1.5 max-lg:nth-2:hidden">
            <span className="border-ink-soft size-4 rounded-full border-2" />
            {device}
          </li>
        ))}
        <li className="bg-paper flex items-center gap-3 rounded-lg px-2 py-2 font-bold">
          <span className="border-tomato size-4 shrink-0 rounded-full border-5" />
          <span className="truncate">{name}</span>
        </li>
      </ul>
    </div>
  );
}

export function Lines() {
  const [typed, setTyped] = useState("Agent Mic");
  const name = typed.trim() || "Agent Mic";

  const rename = (value: string) => {
    setTyped(value);
    signals.name = value.trim() || "Agent Mic";
  };

  const lines: Array<{ key: string; code: ReactNode; note: string }> = [
    { key: "builder", code: "let mic = Device::builder()", note: "Start a device." },
    {
      key: "name",
      code: (
        <>
          {'    .name("'}
          <input
            value={typed}
            maxLength={LONGEST_NAME}
            onChange={(event) => rename(event.target.value)}
            aria-label="Name your microphone"
            spellCheck={false}
            className="bg-cream text-ink rounded px-1 outline-offset-2"
            style={{ width: `calc(${Math.max(4, typed.length)}ch + 0.6rem)` }}
          />
          {'")'}
        </>
      ),
      note: "Give it any name. Go on, type one.",
    },
    { key: "kind", code: "    .kind(Kind::Microphone)", note: "A microphone, or a speaker." },
    {
      key: "format",
      code: "    .format(48_000, 1)",
      note: "48,000 samples a second, one channel.",
    },
    {
      key: "create",
      code: "    .create()?;",
      note: "Now it exists. Your app never asks for admin.",
    },
  ];

  return (
    <section
      id="how-it-works"
      data-scene="lines"
      data-pinned="0.97"
      className="grain bg-paper scene-tall-420 relative grid grid-cols-1"
    >
      <div className="layer-below [--coaster:min(56svh,44vw,36rem)] max-lg:[--coaster:min(44svh,86vw)]">
        <div className="absolute max-lg:inset-x-0 max-lg:top-24 max-lg:mx-auto max-lg:h-[calc(100svh-32rem)] max-lg:w-[74vw] lg:top-[13svh] lg:right-[7vw] lg:h-[79svh] lg:w-[36vw]">
          <div data-driven className="room room-opens grain bg-tomato" />
          <div
            data-anchor
            data-driven
            className="makes-room absolute inset-x-0 top-0 max-lg:bottom-0"
          />
        </div>
      </div>
      <div data-driven className="layer-above leaves">
        <div
          data-driven
          className="after-open text-cream container-x relative flex h-full flex-col max-lg:justify-end max-lg:pb-6 lg:justify-center"
        >
          <h2 className="big">
            Five lines <br className="max-lg:hidden" />
            of code.
          </h2>
          <ol className="mt-4 font-mono text-[clamp(0.8rem,1.35vw,1.2rem)] lg:mt-9">
            {lines.map((line, i) => (
              <li key={line.key} data-driven className="code-line lg:py-1.5" style={{ "--i": i }}>
                <code className="block leading-7 whitespace-pre">{line.code}</code>
                <span className="code-note text-cream block font-sans text-[13px] max-lg:hidden lg:pl-[4ch] lg:text-[15px]">
                  {line.note}
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-3 max-lg:min-h-34 lg:absolute lg:right-[7vw] lg:bottom-[5svh] lg:w-88">
            <DeviceList name={name} />
          </div>
        </div>
      </div>
    </section>
  );
}

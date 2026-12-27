"use client";

import { CopyButton } from "@/components/copy-button";
import { useState } from "react";

const commands = [
  { language: "Rust", command: "cargo add pattie" },
  { language: "Python", command: "pip install pattie" },
  { language: "Node.js", command: "npm install @pattie/pattie" },
];

export function Install() {
  const [chosen, setChosen] = useState(0);
  const { command } = commands[chosen];

  return (
    <div className="bg-ink text-cream w-full rounded-3xl p-2 text-left">
      <fieldset className="flex gap-1">
        <legend className="sr-only">Language</legend>
        {commands.map(({ language }, i) => (
          <button
            key={language}
            type="button"
            aria-pressed={i === chosen}
            onClick={() => setChosen(i)}
            className="aria-pressed:bg-cream aria-pressed:text-ink min-h-9 flex-1 cursor-pointer rounded-full px-3 text-[13px] font-bold"
          >
            {language}
          </button>
        ))}
      </fieldset>
      <div className="flex items-center justify-between gap-3 px-3 pt-2 pb-1">
        <code className="truncate font-mono text-[13px]">{command}</code>
        <CopyButton
          value={command}
          className="text-cheese min-h-9 shrink-0 cursor-pointer text-[13px] font-bold"
        />
      </div>
    </div>
  );
}

"use client";

import { signals } from "@/stage/signals";
import { useRef } from "react";

/** Marks where the burger sits in the hero, and lets you spin it by dragging. */
export function Spinner() {
  const last = useRef({ x: 0, at: 0 });

  return (
    <div
      data-anchor
      className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        last.current = { x: event.clientX, at: event.timeStamp };
        signals.drag.held = true;
        signals.drag.speed = 0;
      }}
      onPointerMove={(event) => {
        if (!signals.drag.held) {
          return;
        }

        const turn = (event.clientX - last.current.x) * 0.011;
        const seconds = Math.max(8, event.timeStamp - last.current.at) / 1000;
        last.current = { x: event.clientX, at: event.timeStamp };
        signals.drag.turn += turn;
        signals.drag.speed = Math.max(-14, Math.min(14, turn / seconds));
      }}
      onLostPointerCapture={() => {
        signals.drag.held = false;
      }}
    />
  );
}

interface Signals {
  /** Loudness of whatever is playing, 0 to 1. Null when nothing is. */
  voice: (() => number) | null;
  /** The name on the flag. */
  name: string;
  /** When the bell was last rung, in performance.now() time. */
  rungAt: number;
  /** Where the pointer is, -1 to 1 from the middle of the window. */
  pointer: { x: number; y: number };
  /** Turn added by dragging the burger, in radians, and how fast it still spins. */
  drag: { held: boolean; turn: number; speed: number };
}

/**
 * What the page and the burger tell each other. Plain mutable state on purpose: it changes every
 * frame, and none of it needs a React render.
 */
export const signals: Signals = {
  voice: null,
  name: "Agent Mic",
  rungAt: -Infinity,
  pointer: { x: 0, y: 0 },
  drag: { held: false, turn: 0, speed: 0 },
};

import { band, smooth } from "@/stage/ease";

/** Everything about the burger that a scene can change. Two poses can be mixed number by number. */
export interface Pose {
  /** 0 stacked, 1 with its layers apart. */
  open: number;
  /** 0 the logo's five layers, 1 with pickles, onion and egg too. */
  extras: number;
  /** 0 no flag, 1 planted in the bun. */
  flag: number;
  /** 0 daylight on paper, 1 a lamp over the desk. */
  night: number;
  /** Lean towards the viewer, in degrees. */
  tilt: number;
  /** Turn around its own axis, in degrees. */
  turn: number;
  /** Which layer is being talked about, counted from the bottom. -1 for none. */
  focus: number;
  size: number;
}

export type SceneName = "hero" | "lines" | "toppings" | "bell" | "desktop" | "order";

const rest: Pose = {
  open: 0,
  extras: 0,
  flag: 0,
  night: 0,
  tilt: 72,
  turn: 0,
  focus: -1,
  size: 1,
};

/** Bottom bun, patty, cheese, pickles, onion, egg, lettuce, top bun. */
export const LAYERS = {
  bottomBun: 0,
  patty: 1,
  cheese: 2,
  pickles: 3,
  onion: 4,
  egg: 5,
  lettuce: 6,
  topBun: 7,
};

/** Line n of the Rust snippet points at this layer. */
const lineLayers = [LAYERS.topBun, LAYERS.lettuce, LAYERS.cheese, LAYERS.patty, LAYERS.bottomBun];

export const LINES = { from: 0.14, to: 0.74 };

export const activeLine = (progress: number) =>
  progress < LINES.from || progress >= LINES.to
    ? -1
    : Math.floor(((progress - LINES.from) / (LINES.to - LINES.from)) * lineLayers.length);

export const TOPPINGS = { from: 0.12, to: 0.62 };

export const activeTopping = (progress: number) =>
  progress < TOPPINGS.from || progress >= TOPPINGS.to
    ? -1
    : Math.floor(((progress - TOPPINGS.from) / (TOPPINGS.to - TOPPINGS.from)) * 5);

export const poses: Record<SceneName, (progress: number) => Pose> = {
  hero: () => rest,
  lines: (p) => {
    const line = activeLine(p);

    return {
      ...rest,
      open: band(p, 0.02, 0.14) - band(p, 0.76, 0.86),
      flag: band(p, 0.86, 0.9),
      tilt: 72 + 5 * band(p, 0.02, 0.2) - 5 * band(p, 0.76, 0.9),
      turn: -8 + 16 * smooth(p),
      focus: line < 0 ? -1 : lineLayers[line],
    };
  },
  toppings: (p) => {
    const topping = activeTopping(p);

    return {
      ...rest,
      extras: 1,
      open: 1 - band(p, 0.66, 0.78),
      tilt: 68 + 4 * band(p, 0.66, 0.8),
      turn: 6 - 12 * p,
      focus: topping < 0 ? -1 : LAYERS.lettuce - topping,
    };
  },
  bell: (p) => ({ ...rest, extras: 1, flag: 1, night: 1, turn: -6 + 8 * p }),
  desktop: (p) => ({ ...rest, extras: 1, flag: 1, night: 1, turn: 8 - 16 * p }),
  order: () => ({ ...rest, extras: 1, flag: 1, tilt: 74, turn: -8 }),
};

const numbers = ["open", "extras", "flag", "night", "tilt", "turn", "size"] as const;

export function mixPose(a: Pose, b: Pose, k: number): Pose {
  const mixed = { ...(k < 0.5 ? a : b) };

  for (const key of numbers) {
    mixed[key] = a[key] + (b[key] - a[key]) * k;
  }

  return mixed;
}

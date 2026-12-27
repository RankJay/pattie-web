export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const smooth = (x: number) => {
  const k = clamp(x);

  return k * k * k * (k * (6 * k - 15) + 10);
};

/** 0 before `from`, 1 after `to`, smooth in between. */
export const band = (x: number, from: number, to: number) => smooth((x - from) / (to - from));

/** Lands with one small overshoot. The reels use the same curve for everything that drops. */
export const pop = (k: number) => 1 - (1 - k) ** 3 * Math.cos(4.2 * k);

export const outExpo = (k: number, power: number) =>
  (1 - 2 ** (-power * clamp(k))) / (1 - 2 ** -power);

/** Frame-rate independent smoothing. */
export const damp = (from: number, to: number, rate: number, dt: number) =>
  mix(from, to, 1 - Math.exp(-rate * dt));

/** Lets the page paint and answer clicks between two heavy steps. */
export const breathe = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, 16);
  });

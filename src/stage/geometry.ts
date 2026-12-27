import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";

/**
 * The burger from the reels. Shapes are ported from `launch-film/burger-reel/src/scene.py` in the
 * Pattie repo, so the site and the films show the same one. Units and axes are the film's: Z is up.
 */

type Point = readonly [number, number];

type Triple = [number, number, number];

const TAU = Math.PI * 2;

const clamp = (x: number) => Math.min(1, Math.max(0, x));

const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;

  return s - Math.floor(s);
};

const fade = (t: number) => t * t * (3 - 2 * t);

function noise(x: number, y: number, z: number) {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const [u, v, w] = [fade(x - i), fade(y - j), fade(z - k)];
  let sum = 0;

  for (let corner = 0; corner < 8; corner += 1) {
    const [a, b, c] = [corner & 1, (corner >> 1) & 1, corner >> 2];
    const weight = (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w);
    sum += weight * hash(i + a, j + b, k + c);
  }

  return sum;
}

export function fbm(x: number, y: number, z: number, octaves: number) {
  let [sum, size, scale] = [0, 0.5, 1];

  for (let i = 0; i < octaves; i += 1) {
    sum += size * noise(x * scale, y * scale, z * scale);
    size *= 0.55;
    scale *= 2.03;
  }

  return sum;
}

interface SurfaceOptions {
  columns: number;
  rows: number;
  /** True when the last column joins the first, as on anything turned on a lathe. */
  wrap: boolean;
  at: (u: number, v: number) => Triple;
  color?: (point: Triple) => Color;
}

function surface({ columns, rows, wrap, at, color }: SurfaceOptions) {
  const across = wrap ? columns : columns + 1;
  const count = across * (rows + 1);
  const position = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const tint = color ? new Float32Array(count * 3) : null;
  const index: number[] = [];

  for (let i = 0; i < across; i += 1) {
    let previous: Triple | null = null;
    let run = 0;

    for (let j = 0; j <= rows; j += 1) {
      const n = i * (rows + 1) + j;
      const p = at(i / columns, j / rows);
      position.set(p, n * 3);
      run += previous ? Math.hypot(p[0] - previous[0], p[1] - previous[1], p[2] - previous[2]) : 0;
      previous = p;

      // Unrolled around the axis, so the grain neither pinches nor shows a seam.
      const angle = Math.atan2(p[1], p[0]);
      const reach = wrap ? run : Math.hypot(p[0], p[1]);
      uv.set([Math.cos(angle) * reach, Math.sin(angle) * reach], n * 2);

      if (tint && color) {
        color(p).toArray(tint, n * 3);
      }

      if (i < columns && j < rows) {
        const next = ((i + 1) % across) * (rows + 1) + j;
        index.push(n, next, next + 1, n, next + 1, n + 1);
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));

  if (tint) {
    geometry.setAttribute("color", new BufferAttribute(tint, 3));
  }

  geometry.setIndex(index);
  geometry.computeVertexNormals();

  return geometry;
}

/** Splits long profile segments, so there are vertices to displace and to colour. */
function resample(profile: readonly Point[], step: number) {
  const points: Point[] = [profile[0]];

  for (let i = 1; i < profile.length; i += 1) {
    const [a, b] = [profile[i - 1], profile[i]];
    const parts = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));

    for (let k = 1; k <= parts; k += 1) {
      points.push([a[0] + ((b[0] - a[0]) * k) / parts, a[1] + ((b[1] - a[1]) * k) / parts]);
    }
  }

  return points;
}

interface LatheOptions {
  profile: readonly Point[];
  segments: number;
  wobble?: (angle: number, radius: number, z: number) => number;
  color?: (point: Triple) => Color;
}

export function lathe({ profile, segments, wobble, color }: LatheOptions) {
  return surface({
    columns: segments,
    rows: profile.length - 1,
    wrap: true,
    color,
    at: (u, v) => {
      const [radius, z] = profile[Math.round(v * (profile.length - 1))];
      const angle = u * TAU;
      const r = radius * (wobble ? wobble(angle, radius, z) : 1);

      return [r * Math.cos(angle), r * Math.sin(angle), z];
    },
  });
}

const dome = (radius: number, height: number, z: number, power: number, steps: number): Point[] =>
  Array.from({ length: steps }, (_, i) => {
    const a = 0.02 + ((Math.PI / 2 - 0.021) * i) / (steps - 1);

    return [radius * Math.cos(a) ** power, z + height * Math.sin(a)];
  });

const crust: ReadonlyArray<readonly [number, Color]> = [
  [0, new Color("#f3d9a6")],
  [0.13, new Color("#e2ac60")],
  [0.45, new Color("#c98338")],
  [0.85, new Color("#a35d20")],
];

function baked(height: number) {
  const h = clamp(height);
  const next = crust.findIndex(([stop]) => stop >= h);

  if (next === -1) {
    return crust[crust.length - 1][1].clone();
  }

  if (next === 0) {
    return crust[0][1].clone();
  }

  const [from, to] = [crust[next - 1], crust[next]];

  return from[1].clone().lerp(to[1], (h - from[0]) / (to[0] - from[0]));
}

const grain = ([x, y, z]: Triple) => (fbm(x * 2.6 + 9, y * 2.6 + 4, z * 2.6, 4) - 0.5) * 0.4;

export const TOP_BUN_BASE = 0.145;

export const TOP_BUN_HEIGHT = 0.8;

export const bottomBun = () =>
  lathe({
    segments: 128,
    profile: resample(
      [
        [0.0001, -0.8],
        [0.8, -0.8],
        [0.92, -0.76],
        [0.985, -0.68],
        [1, -0.58],
        [0.99, -0.49],
        [0.95, -0.445],
        [0.86, -0.435],
        [0.0001, -0.435],
      ],
      0.07,
    ),
    wobble: (a) => 1 + 0.012 * Math.sin(3 * a + 1) + 0.007 * Math.sin(7 * a),
    color: (p) => baked(0.62 - 0.5 * p[2] + grain(p) - (p[2] > -0.45 ? 0.45 : 0)),
  });

export const topBun = () =>
  lathe({
    segments: 144,
    profile: [
      ...resample(
        [
          [0.0001, TOP_BUN_BASE],
          [0.9, TOP_BUN_BASE],
          [0.965, TOP_BUN_BASE + 0.02],
          [1, TOP_BUN_BASE + 0.07],
        ],
        0.1,
      ),
      ...dome(1.005, TOP_BUN_HEIGHT - 0.09, TOP_BUN_BASE + 0.09, 0.62, 40),
    ],
    wobble: (a) => 1 + 0.01 * Math.sin(2 * a + 0.5) + 0.006 * Math.sin(5 * a),
    color: (p) => baked((p[2] - TOP_BUN_BASE) * 1.05 + 0.04 + grain(p)),
  });

const PATTY_BASE = -0.425;

export const PATTY_MIDDLE = PATTY_BASE + 0.2;

export function patty() {
  const dark = new Color("#2c170e");
  const light = new Color("#6a3d25");

  return lathe({
    segments: 220,
    profile: resample(
      [
        [0.0001, PATTY_BASE],
        [0.9, PATTY_BASE],
        [1, PATTY_BASE + 0.05],
        [1.045, PATTY_BASE + 0.13],
        [1.05, PATTY_BASE + 0.2],
        [1.045, PATTY_BASE + 0.28],
        [1, PATTY_BASE + 0.35],
        [0.9, PATTY_BASE + 0.4],
        [0.0001, PATTY_BASE + 0.4],
      ],
      0.035,
    ),
    wobble: (a, r, z) => {
      // Smoother at the front, where the bars sit.
      const front = Math.abs(((a + Math.PI / 2 + Math.PI) % TAU) - Math.PI);
      const rough = 0.25 + 0.75 * Math.min(1, front / 0.75);

      const waves =
        0.018 * Math.sin(9 * a + z * 9) +
        0.014 * Math.sin(17 * a - z * 20) +
        0.01 * Math.sin(31 * a);

      const lumps = fbm(Math.cos(a) * 7, Math.sin(a) * 7, z * 9, 3) - 0.45;

      // Only the rim is lumpy. Carried inwards, the lumps would draw spokes across the top.
      const rim = fade(clamp((r - 0.72) / 0.26));

      return 1 + (waves * rough + lumps * 0.05) * rim;
    },
    color: ([x, y, z]) => dark.clone().lerp(light, clamp(fbm(x * 5, y * 5, z * 6, 4) * 1.5 - 0.3)),
  });
}

export const cheese = () =>
  surface({
    columns: 48,
    rows: 97,
    wrap: false,
    at: (u, v) => {
      // Rows go up the underside and back over the top, which gives the slice an edge.
      const fold = v * 97;
      const under = fold > 48;
      const x = u * 2 - 1;
      const y = 2 * ((under ? 97 - fold : fold) / 48) - 1;
      const past = Math.max(0, Math.hypot(x, y) - 0.97);
      const z = 0.012 - 0.62 * past ** 1.25;

      return [x * (1 - 0.1 * past), y * (1 - 0.1 * past), under ? z - 0.032 : z];
    },
  });

export function lettuce() {
  const pale = new Color("#b5dc55");
  const green = new Color("#5f9f1f");

  return surface({
    columns: 240,
    rows: 24,
    wrap: true,
    at: (u, v) => {
      const a = u * TAU;
      const k = 1 - v;
      const reach = k * (1.1 + 0.035 * Math.sin(5 * a + 1) + 0.03 * Math.sin(11 * a));

      const ruffle =
        k ** 5 * (0.075 * Math.sin(19 * a + 2 * Math.sin(3 * a)) + 0.03 * Math.sin(41 * a));

      return [reach * Math.cos(a) + 1e-4, reach * Math.sin(a), 0.105 + ruffle - 0.05 * k ** 6];
    },
    color: ([x, y, z]) =>
      green.clone().lerp(pale, clamp((z - 0.02) * 6 + fbm(x * 9, y * 9, 0, 3) * 0.5 - 0.2)),
  });
}

/* The three toppings that only join for the frameworks. */

const PICKLE = 0.06;

export const pickle = () =>
  lathe({
    segments: 64,
    profile: [
      [0.0001, PICKLE],
      [0.35, PICKLE],
      [0.37, PICKLE + 0.012],
      [0.37, PICKLE + 0.052],
      [0.35, PICKLE + 0.064],
      [0.3, PICKLE + 0.067],
      [0.15, PICKLE + 0.067],
      [0.0001, PICKLE + 0.066],
    ],
    wobble: (a, r) => 1 + 0.022 * Math.sin(14 * a) * (r > 0.34 ? 1 : 0),
    color: ([x, y]) => new Color(Math.hypot(x, y) > 0.325 ? "#3f6d17" : "#b3cd5e"),
  });

export const onionRing = (radius: number) =>
  lathe({
    segments: 110,
    profile: [
      [radius - 0.115, 0.151],
      [radius - 0.02, 0.145],
      [radius, 0.157],
      [radius, 0.215],
      [radius - 0.02, 0.228],
      [radius - 0.03, 0.227],
      [radius - 0.115, 0.221],
      [radius - 0.115, 0.151],
    ],
    wobble: (a) => 1 + 0.018 * Math.sin(2 * a + radius * 9),
    color: ([x, y]) => new Color(Math.hypot(x, y) > radius - 0.024 ? "#8e2f6b" : "#f6e9f0"),
  });

export const eggWhite = () =>
  surface({
    columns: 140,
    rows: 32,
    wrap: true,
    at: (u, v) => {
      const a = u * TAU;
      const under = v < 0.3;
      const k = under ? v / 0.3 : (1 - v) / 0.7;

      const edge =
        1.02 + 0.07 * Math.sin(3 * a + 0.7) + 0.05 * Math.sin(5 * a + 2) + 0.025 * Math.sin(9 * a);

      const top = 0.252 + 0.063 * (1 - k ** 5) - 0.03 * Math.max(0, k - 0.85);

      return [
        k * edge * Math.cos(a) + 1e-4,
        k * edge * Math.sin(a),
        under ? 0.225 + 0.02 * k : top,
      ];
    },
  });

export const yolk = () =>
  lathe({
    segments: 64,
    profile: [...dome(0.36, 0.2, 0.295, 1, 18)],
  });

/** Sesame seeds, spread like the film's: far enough apart that none touch. */
export function seedSpots() {
  const spots: Array<{ at: Triple; normal: Triple; turn: number }> = [];

  for (let tries = 0; spots.length < 54 && tries < 4000; tries += 1) {
    const a = hash(tries, 1, 3) * TAU;
    const e = Math.asin(0.3 + 0.695 * hash(tries, 2, 7));
    const r = 1.008 * Math.cos(e) ** 0.62;
    const at: Triple = [r * Math.cos(a), r * Math.sin(a), 0.09 + 0.71 * Math.sin(e)];

    const crowded = spots.some(
      ({ at: b }) => Math.hypot(at[0] - b[0], at[1] - b[1], at[2] - b[2]) < 0.19,
    );

    if (!crowded) {
      const lean = at[2] > 0.4 ? 0.9 : 0.6;
      spots.push({
        at,
        normal: [at[0] * 0.75, at[1] * 0.75, at[2] * lean],
        turn: hash(tries, 5, 1) * Math.PI,
      });
    }
  }

  return spots;
}

export const FLAG_HEIGHT = 0.46;

export const flagWave = (x: number) => -0.02 - 0.055 * Math.sin(x * 4.2) * Math.min(1, x * 2);

export function flagCloth(width: number) {
  const columns = 40;

  const geometry = surface({
    columns,
    rows: 4,
    wrap: false,
    at: (u, v) => [u * width + 0.015, flagWave(u * width), 0.66 + v * FLAG_HEIGHT],
  });

  const uv = geometry.getAttribute("uv");

  for (let i = 0; i <= columns; i += 1) {
    for (let j = 0; j <= 4; j += 1) {
      uv.setXY(i * 5 + j, i / columns, j / 4);
    }
  }

  return geometry;
}

export function paintFlag(name: string, font: string) {
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  const scale = 260;
  canvas.height = Math.round(FLAG_HEIGHT * scale);

  if (!pen) {
    return { texture: new CanvasTexture(canvas), width: 1.42 };
  }

  const face = `700 ${Math.round(0.26 * scale)}px ${font}`;
  pen.font = face;
  const width = Math.min(2.5, Math.max(0.9, pen.measureText(name).width / scale + 0.24));
  canvas.width = Math.round(width * scale);
  pen.fillStyle = "#fff6e4";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.font = face;
  pen.fillStyle = "#2a1810";
  pen.textBaseline = "middle";
  pen.fillText(name, 0.11 * scale, canvas.height * 0.54, canvas.width - 0.2 * scale);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;

  return { texture, width };
}

/** A small tiling height map: the crumb of the bun and the crust of the patty. */
export function grainTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const pen = canvas.getContext("2d");

  if (pen) {
    const image = pen.createImageData(size, size);

    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        // Walking a torus in noise space is what makes the edges meet.
        const [a, b] = [(x / size) * TAU, (y / size) * TAU];

        const value = fbm(
          Math.cos(a) * 3 + Math.cos(b) * 3 + 20,
          Math.sin(a) * 3 + 20,
          Math.sin(b) * 3 + 20,
          4,
        );

        const shade = clamp((value - 0.2) * 1.6) * 255;
        image.data.set([shade, shade, shade, 255], (y * size + x) * 4);
      }
    }

    pen.putImageData(image, 0, 0);
  }

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;

  return texture;
}

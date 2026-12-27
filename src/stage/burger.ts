import { breathe, clamp, mix } from "@/stage/ease";
import {
  bottomBun,
  cheese,
  eggWhite,
  flagCloth,
  grainTexture,
  lathe,
  lettuce,
  onionRing,
  paintFlag,
  patty,
  PATTY_MIDDLE,
  pickle,
  seedSpots,
  TOP_BUN_BASE,
  topBun,
  yolk,
} from "@/stage/geometry";
import { LAYERS, type Pose } from "@/stage/poses";
import {
  BoxGeometry,
  CapsuleGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
  type Texture,
} from "three";

/** How far each layer moves when the burger comes apart: with five layers, and with all eight. */
const apart = {
  five: [-0.78, 0, 0.52, 0.52, 0.52, 0.52, 0.98, 1.42],
  eight: [-1.42, -0.92, -0.3, 0.24, 0.8, 1.4, 2.02, 2.62],
};

/** What the three extra toppings add to the height of the stack. */
const EXTRA_HEIGHT = 0.28;

const BAR_COUNT = 10;

const BAR_STRETCH = 0.25;

/** The bars of the logo, left to right. */
export const LOGO_BARS = [24, 48, 36, 60, 40, 56, 32, 52, 32, 16].map((height) => height / 60);

const up = new Vector3(0, 0, 1);

function solid(geometry: BufferGeometry, material: Material) {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  return mesh;
}

function seeds(material: Material) {
  const spots = seedSpots();
  const mesh = new InstancedMesh(new SphereGeometry(1, 14, 10), material, spots.length);
  const [turn, twist, matrix] = [new Quaternion(), new Quaternion(), new Matrix4()];
  const size = new Vector3(0.036, 0.062, 0.024);

  for (const [i, spot] of spots.entries()) {
    const normal = new Vector3(...spot.normal).normalize();
    turn.setFromUnitVectors(up, normal).multiply(twist.setFromAxisAngle(up, spot.turn));
    const at = new Vector3(...spot.at).addScaledVector(normal, 0.004);
    at.z += TOP_BUN_BASE;
    mesh.setMatrixAt(i, matrix.compose(at, turn, size));
  }

  mesh.castShadow = true;
  mesh.receiveShadow = true;

  return mesh;
}

/** Bars whose length changes while their round ends stay round. */
function soundBars(material: Material) {
  const geometry = new CapsuleGeometry(0.03, 0.002, 6, 14).rotateX(Math.PI / 2);
  const position = geometry.getAttribute("position");
  const tall: number[] = [];

  for (let i = 0; i < position.count; i += 1) {
    tall.push(0, 0, (Math.sign(position.getZ(i)) * BAR_STRETCH) / 2);
  }

  geometry.morphAttributes.position = [new Float32BufferAttribute(tall, 3)];
  geometry.morphTargetsRelative = true;

  return Array.from({ length: BAR_COUNT }, (_, i) => {
    const bar = new Mesh(geometry, material);
    const a = ((-29 + (58 * i) / 9) * Math.PI) / 180;
    bar.position.set(1.072 * Math.sin(a), -1.072 * Math.cos(a), PATTY_MIDDLE);
    bar.frustumCulled = false;

    return bar;
  });
}

export async function createBurger(font: string) {
  const grain = grainTexture();
  await breathe();
  grain.repeat.set(5, 5);
  const crust = grain.clone();
  crust.repeat.set(2.2, 2.2);

  const bun = new MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.46,
    clearcoat: 0.3,
    clearcoatRoughness: 0.34,
    bumpMap: grain,
    bumpScale: 0.9,
  });

  const meat = new MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.5,
    clearcoat: 0.45,
    clearcoatRoughness: 0.28,
    bumpMap: crust,
    bumpScale: 7,
  });

  const sauce = (color: string, roughness: number, clearcoat: number) =>
    new MeshPhysicalMaterial({ color, roughness, clearcoat, clearcoatRoughness: 0.2 });

  const slice = sauce("#ffb400", 0.5, 0.1);

  const leaf = new MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.42,
    clearcoat: 0.3,
    side: DoubleSide,
    emissive: new Color("#3c7a08"),
    emissiveIntensity: 0.22,
  });

  const wet = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.55 });

  const bars = new MeshStandardMaterial({
    color: "#fff1d6",
    emissive: "#fff1d6",
    emissiveIntensity: 0.55,
    roughness: 0.4,
  });

  const root = new Group();
  const tilt = new Group();
  const spin = new Group();
  root.add(tilt.add(spin));

  const layers = Array.from({ length: 8 }, () => {
    const layer = new Group();
    spin.add(layer);

    return layer;
  });

  layers[LAYERS.bottomBun].add(solid(bottomBun(), bun));
  const barMeshes = soundBars(bars);
  await breathe();
  layers[LAYERS.patty].add(solid(patty(), meat), ...barMeshes);
  await breathe();
  layers[LAYERS.cheese].add(solid(cheese(), slice));

  const pickleGeometry = pickle();

  for (let i = 0; i < 6; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const one = solid(pickleGeometry, wet);
    one.position.set(i < 5 ? 0.6 * Math.cos(a) : 0, i < 5 ? 0.6 * Math.sin(a) : 0, i * 0.004);
    layers[LAYERS.pickles].add(one);
  }

  for (const radius of [1, 0.8, 0.6, 0.4]) {
    layers[LAYERS.onion].add(solid(onionRing(radius), wet));
  }

  const yellow = solid(yolk(), sauce("#ffa90f", 0.14, 0.9));
  yellow.position.set(0.12, -0.34, 0);
  layers[LAYERS.egg].add(solid(eggWhite(), sauce("#fffdf6", 0.3, 0.5)), yellow);

  await breathe();
  layers[LAYERS.lettuce].add(solid(lettuce(), leaf));
  await breathe();
  layers[LAYERS.topBun].add(solid(topBun(), bun), seeds(sauce("#fff1d6", 0.4, 0.3)));

  const flag = new Group();

  const stick = solid(
    lathe({
      segments: 16,
      profile: [
        [0.0001, -0.35],
        [0.022, -0.25],
        [0.022, 1.14],
        [0.0001, 1.15],
      ],
    }),
    new MeshStandardMaterial({ color: "#e2b878", roughness: 0.6 }),
  );

  const paper = new MeshStandardMaterial({ roughness: 0.75, side: DoubleSide });
  const cloth = solid(new BoxGeometry(), paper);
  flag.add(stick, cloth);
  flag.rotation.z = -0.07;
  layers[LAYERS.topBun].add(flag);

  let written = "";
  let texture: Texture | null = null;

  function name(text: string) {
    if (text === written) {
      return;
    }

    written = text;
    texture?.dispose();
    cloth.geometry.dispose();
    const painted = paintFlag(text, font);
    texture = painted.texture;
    paper.map = painted.texture;
    paper.needsUpdate = true;
    cloth.geometry = flagCloth(painted.width);
  }

  const focus = layers.map(() => 0);

  /** `levels` are the ten bars, 0 to 1. `focusRate` is how far to move towards the focused layer. */
  function pose(p: Pose, levels: readonly number[], focusRate: number) {
    tilt.rotation.x = (-p.tilt * Math.PI) / 180;
    spin.rotation.z = (p.turn * Math.PI) / 180;

    for (const [i, layer] of layers.entries()) {
      const extra = i >= LAYERS.pickles && i <= LAYERS.egg;
      const lifted = i >= LAYERS.lettuce ? EXTRA_HEIGHT * p.extras : 0;
      const offset = mix(apart.five[i], apart.eight[i], p.extras);
      focus[i] = mix(focus[i], p.focus === i ? 1 : 0, focusRate);
      layer.position.z = offset * p.open + lifted + focus[i] * 0.13 * p.open;
      layer.rotation.z = focus[i] * 0.3 * (i % 2 ? 1 : -1);

      if (extra) {
        layer.visible = p.extras > 0.01;
        layer.scale.set(mix(0.3, 1, p.extras), mix(0.3, 1, p.extras), 1);
      }
    }

    for (const [i, bar] of barMeshes.entries()) {
      if (bar.morphTargetInfluences) {
        bar.morphTargetInfluences[0] = clamp(levels[i]);
      }
    }

    flag.visible = p.flag > 0.001;
    flag.position.set(-0.42, 0, mix(3.4, TOP_BUN_BASE + 0.68, clamp(p.flag) ** 1.6));
  }

  /** The height of the whole thing and where its middle is, in units of one bun radius. */
  function frame(p: Pose) {
    const extras = EXTRA_HEIGHT * p.extras;

    const top =
      0.95 + extras + mix(apart.five[7], apart.eight[7], p.extras) * p.open + 0.95 * clamp(p.flag);

    const bottom = -0.8 + mix(apart.five[0], apart.eight[0], p.extras) * p.open;

    return { height: top - bottom + 0.35, middle: (top + bottom) / 2 };
  }

  const point = new Vector3();
  const layerHeights = [-0.62, PATTY_MIDDLE, 0, 0.09, 0.19, 0.27, 0.09, 0.45];

  /** Where the right-hand edge of a layer is in the world, for the lines that point at it. */
  function edge(layer: number) {
    point.set(1.02, 0, layerHeights[layer] + layers[layer].position.z);

    return tilt.localToWorld(point);
  }

  return { root, name, pose, frame, edge };
}

export function createBell(reflections: Texture) {
  const root = new Group();
  const lean = new Group();
  lean.rotation.x = (-62 * Math.PI) / 180;
  root.add(lean);

  const metal = (color: string, roughness: number) =>
    new MeshPhysicalMaterial({
      color,
      roughness,
      metalness: 1,
      side: DoubleSide,
      // Metal is only what it reflects. The dimmed room of the night scenes would leave it brown.
      envMap: reflections,
      envMapIntensity: 1.6,
    });

  const dome: Array<[number, number]> = Array.from({ length: 40 }, (_, i) => {
    const a = 0.04 + ((Math.PI / 2 - 0.041) * i) / 39;

    return [0.965 * Math.cos(a) ** 0.72, 0.235 + 0.545 * Math.sin(a)];
  });

  const foot = solid(
    lathe({
      segments: 96,
      profile: [
        [0.0001, 0],
        [0.99, 0],
        [1.03, 0.03],
        [1.03, 0.09],
        [0.97, 0.13],
        [0.0001, 0.14],
      ],
    }),
    new MeshPhysicalMaterial({ color: "#17130f", roughness: 0.35, clearcoat: 0.4 }),
  );

  const brass = solid(
    lathe({
      segments: 120,
      profile: [[0.8, 0.17], [0.96, 0.17], [1, 0.185], [1.002, 0.205], [0.985, 0.225], ...dome],
    }),
    metal("#f7bd4a", 0.22),
  );

  const chrome = metal("#e3e2de", 0.2);
  const plunger = new Group();
  plunger.add(
    solid(
      lathe({
        segments: 24,
        profile: [
          [0.05, 0.8],
          [0.05, 1],
        ],
      }),
      chrome,
    ),
    solid(
      lathe({
        segments: 48,
        profile: [
          [0.0001, 0.98],
          [0.13, 0.98],
          [0.165, 1],
          [0.165, 1.03],
          [0.12, 1.07],
          [0.0001, 1.085],
        ],
      }),
      chrome,
    ),
  );

  const nut = solid(
    lathe({
      segments: 48,
      profile: [
        [0.0001, 0.77],
        [0.17, 0.77],
        [0.18, 0.79],
        [0.18, 0.83],
        [0.15, 0.86],
        [0.0001, 0.86],
      ],
    }),
    chrome,
  );

  lean.add(foot, brass, nut, plunger);

  /** `since` is the time since it was rung, in seconds. */
  function ring(since: number) {
    const press = since < 0.4 ? Math.exp(-since * 12) : 0;
    plunger.position.z = -0.1 * press;
    lean.rotation.y = since < 1.5 ? 0.045 * Math.sin(since * 60) * Math.exp(-since * 5) : 0;
  }

  return { root, ring };
}

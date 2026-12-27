import { createBell, createBurger, LOGO_BARS } from "@/stage/burger";
import type { Frame, Scene } from "@/stage/director";
import { band, breathe, clamp, damp, mix, outExpo } from "@/stage/ease";
import { mixPose, poses, type Pose, type SceneName } from "@/stage/poses";
import { signals } from "@/stage/signals";
import {
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene as World,
  ShadowMaterial,
  VSMShadowMap,
  WebGLRenderer,
} from "three";

/** The window is this many world units high at the level of the page. */
const VIEW_HEIGHT = 10;

const FOV = 26;

const CAMERA_Z = VIEW_HEIGHT / 2 / Math.tan((FOV * Math.PI) / 360);

/** How far the burger floats above the page, in bun radii. It sets how far the shadow falls. */
const LIFT = 1.15;

const BURGER_WIDTH = 2.3;

const MAX_PIXEL_RATIO = 1.75;

interface Placement {
  x: number;
  y: number;
  scale: number;
}

const isBurgerScene = (name: string): name is SceneName => name in poses;

/** A warm room with two softboxes. It is what the glaze on the bun reflects. */
function studio(renderer: WebGLRenderer) {
  const room = new World();
  room.background = new Color("#8f7f6c");
  const box = new BoxGeometry();

  const panel = (at: [number, number, number], size: [number, number, number], glow: number) => {
    const light = new Mesh(
      box,
      new MeshBasicMaterial({ color: new Color(glow, glow, glow * 0.94) }),
    );

    light.position.set(...at);
    light.scale.set(...size);
    light.lookAt(0, 0, 0);
    room.add(light);
  };

  panel([-5, 5, 6], [3, 3, 0.1], 16);
  panel([6, 3, 4], [1.4, 3.4, 0.1], 7);
  panel([0, -7, 3], [8, 2, 0.1], 0.7);
  const generator = new PMREMGenerator(renderer);
  const map = generator.fromScene(room, 0.02).texture;
  generator.dispose();

  return map;
}

export async function createStage(canvas: HTMLCanvasElement, font: string) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = VSMShadowMap;

  const world = new World();
  await breathe();
  const reflections = studio(renderer);
  world.environment = reflections;
  await breathe();
  const camera = new PerspectiveCamera(FOV, 1, 1, 60);
  camera.position.z = CAMERA_Z;

  const key = new DirectionalLight("#fff0dc", 3);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  key.shadow.radius = 5;
  key.shadow.blurSamples = 14;
  key.shadow.normalBias = 0.03;
  const ambient = new AmbientLight("#ffe9cf", 0.5);

  const page = new Mesh(
    new PlaneGeometry(60, 30),
    new ShadowMaterial({ color: "#2a1208", opacity: 0.34 }),
  );

  page.receiveShadow = true;
  world.add(key, key.target, ambient, page);

  const burger = await createBurger(font);
  await breathe();
  const bell = createBell(reflections);
  world.add(burger.root, bell.root);

  let [width, height, ratio] = [0, 0, Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO)];
  let drawn = true;
  let slow = 0;
  let current: Pose | null = null;
  const levels = LOGO_BARS.map((bar) => bar * 0.6);
  const labels = document.querySelectorAll<HTMLElement>("[data-layer]");

  /**
   * The canvas is as tall as the window can get, so a phone's sliding address bar does not change
   * it. Giving it a new size clears it and costs a frame.
   */
  function resize() {
    if (canvas.clientWidth === width && canvas.clientHeight === height) {
      return;
    }

    [width, height] = [canvas.clientWidth, canvas.clientHeight];
    setSize();
  }

  function setSize() {
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  const unit = () => VIEW_HEIGHT / height;

  function place(anchor: HTMLElement, pose: Pose): Placement {
    const box = anchor.getBoundingClientRect();
    const frame = burger.frame(pose);

    const scale =
      Math.min(box.width / BURGER_WIDTH, box.height / frame.height) * unit() * pose.size;

    // A scene far off screen should not fling the burger across several windows.
    const middle = clamp(box.top + box.height / 2, -height, height * 2);

    return {
      x: (box.left + box.width / 2 - width / 2) * unit(),
      y: (height / 2 - middle) * unit() - (frame.middle * 0.95 - 0.1) * scale,
      scale,
    };
  }

  /** The scenes the burger is between, in page order, each with how far it has taken over. */
  function between(scenes: readonly Scene[]) {
    const parts: Array<{ anchor: HTMLElement; pose: Pose; k: number }> = [];

    for (const { anchor, name: scene, enter, progress } of scenes) {
      if (!anchor || !isBurgerScene(scene)) {
        continue;
      }

      const k = parts.length > 0 ? band(enter, 0.1, 0.95) : 1;

      if (k === 0) {
        break;
      }

      if (k === 1) {
        // Nothing is left of the scenes before this one, so nobody has to measure them.
        parts.length = 0;
      }

      parts.push({ anchor, pose: poses[scene](progress), k });
    }

    return parts;
  }

  /**
   * The pose eases after the scroll, which gives the burger weight. Its place does not: trailing the
   * page by even a few frames looks like it is sliding over the paper.
   */
  function follow(scenes: readonly Scene[], rate: number) {
    const parts = between(scenes);

    if (parts.length === 0) {
      return null;
    }

    const goal = parts.map(({ pose }) => pose).reduce((a, b, i) => mixPose(a, b, parts[i].k));
    const pose = current ? { ...mixPose(current, goal, rate), focus: goal.focus } : goal;

    const spot = parts
      .map(({ anchor }) => place(anchor, pose))
      .reduce((a, b, i) => ({
        x: mix(a.x, b.x, parts[i].k),
        y: mix(a.y, b.y, parts[i].k),
        scale: mix(a.scale, b.scale, parts[i].k),
      }));

    current = pose;

    return { ...spot, pose };
  }

  function listen(now: number, dt: number, still: boolean) {
    const loud = signals.voice?.() ?? null;
    const silenced = now - signals.rungAt < 900;

    for (const [i, bar] of LOGO_BARS.entries()) {
      const t = now / 1000 - Math.abs(i - 4.5) * 0.016;
      const wave = 0.72 + 0.28 * Math.sin(t * (15 + 2.3 * ((i * 7) % 5)) + i * 1.9);
      const idle = still ? bar * 0.62 : bar * (0.5 + 0.16 * Math.sin(t * 2.1 + i * 0.9));
      const level = loud === null ? idle : 0.06 + 0.94 * loud * wave * bar;
      levels[i] = silenced ? 0 : damp(levels[i], level, 26, dt);
    }
  }

  function turnByHand(dt: number) {
    const { drag } = signals;

    if (!drag.held) {
      drag.turn += drag.speed * dt;
      drag.speed *= Math.exp(-2.2 * dt);

      if (Math.abs(drag.speed) < 0.6) {
        // Settle with the bars facing forward again.
        const home = Math.round(drag.turn / (Math.PI * 2)) * Math.PI * 2;
        drag.turn = damp(drag.turn, home, 2.4, dt);
      }
    }

    return (drag.turn * 180) / Math.PI;
  }

  function placeBell(scenes: readonly Scene[], now: number) {
    const seat = scenes
      .find(({ name }) => name === "bell")
      ?.element.querySelector("[data-bell]")
      ?.getBoundingClientRect();

    bell.root.visible = seat !== undefined && seat.bottom > -80 && seat.top < height + 80;

    if (seat && bell.root.visible) {
      const scale = (seat.width / 2.2) * unit();
      bell.root.scale.setScalar(scale);
      bell.root.position.set(
        (seat.left + seat.width / 2 - width / 2) * unit(),
        (height / 2 - seat.top - seat.height * 0.66) * unit(),
        scale * 0.55,
      );
      bell.ring((now - signals.rungAt) / 1000);
    }
  }

  function placeLabels(scenes: readonly Scene[]) {
    const scene = scenes.find(({ name }) => name === "toppings");
    const box = labels[0]?.offsetParent?.getBoundingClientRect();

    // They only show while that scene is pinned.
    if (!box || !scene || scene.progress === 0 || scene.progress === 1) {
      return;
    }

    for (const label of labels) {
      const spot = burger.edge(Number(label.dataset.layer)).project(camera);
      const x = ((spot.x + 1) / 2) * width - box.left;
      const y = ((1 - spot.y) / 2) * height - box.top;
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateY(-50%)`;
    }
  }

  /** Drops the resolution once if this machine cannot keep up. */
  function watchSpeed(dt: number) {
    slow = dt > 0.024 ? slow + 1 : Math.max(0, slow - 1);

    if (slow > 45 && ratio > 1) {
      ratio = Math.max(1, ratio * 0.72);
      slow = 0;
      setSize();
    }
  }

  /** Draws one frame. True while there is something on the canvas. */
  function draw({ now, dt, scenes, sinceOpen, still }: Frame) {
    const spot = follow(scenes, still ? 1 : 1 - Math.exp(-11 * dt));

    if (!spot) {
      return false;
    }

    const { x, y, pose } = spot;
    // The entrance from the reel: pressed flat behind the photo, then up and round to the front.
    const grow = still ? 1 : outExpo(sinceOpen / 1.3, 7);
    const rise = still ? 1 : band(sinceOpen, 0.1, 0.62);
    const onPage = spot.scale * mix(0.45, 1, grow);
    const lift = LIFT * onPage * rise * mix(1, 0.5, pose.night);
    // Nearer the camera things look bigger, so it shrinks to stay the size its box asks for.
    const reach = (CAMERA_Z - lift) / CAMERA_Z;
    const scale = onPage * reach;
    const { root } = burger;
    root.visible = sinceOpen >= 0;
    root.position.set(x * reach, y * reach, lift);
    root.scale.set(scale, scale, scale * mix(0.03, 1, rise));

    listen(now, dt, still);
    burger.name(signals.name);
    const seconds = now / 1000;
    const sway = still ? 0 : 3 * Math.sin(seconds * 0.7);
    const entrance = still ? 0 : -215 * (1 - outExpo(sinceOpen / 1.75, 6.5));
    burger.pose(
      {
        ...pose,
        turn: pose.turn + entrance + sway + signals.pointer.x * 9 + turnByHand(dt),
        tilt: pose.tilt - signals.pointer.y * 4,
      },
      levels,
      1 - Math.exp(-14 * dt),
    );
    placeBell(scenes, now);

    const span = burger.frame(pose).height * spot.scale;
    const seen = y + span > -VIEW_HEIGHT / 2 - 2 && y - span < VIEW_HEIGHT / 2 + 2;

    if (!seen && !bell.root.visible) {
      if (drawn) {
        renderer.clear();
        drawn = false;
      }

      return false;
    }

    drawn = true;
    key.intensity = mix(3.1, 2.5, pose.night);
    ambient.intensity = mix(0.75, 0.16, pose.night);
    world.environmentIntensity = mix(0.62, 0.3, pose.night);
    page.material.opacity = mix(0.3, 0.55, pose.night);

    const lens = key.shadow.camera;
    const reachOfShadow = Math.max(3.4 * spot.scale, span * 1.15);
    key.target.position.set(x, y - 0.4 * spot.scale, 0);
    key.position.set(x - 5.2, y + 5.6, 9);
    [lens.left, lens.right, lens.top, lens.bottom] = [-1, 1, 1, -1].map((s) => s * reachOfShadow);
    lens.near = 1;
    lens.far = 26;
    lens.updateProjectionMatrix();

    renderer.render(world, camera);
    placeLabels(scenes);
    watchSpeed(dt);

    return true;
  }

  /**
   * Draws everything there is into a single pixel, so shaders, textures and shapes are on the
   * graphics card before a scene needs them. Otherwise the first egg, flag or bell drops a frame.
   */
  async function warm() {
    burger.name(signals.name);
    burger.pose({ ...poses.bell(0), open: 1 }, levels, 1);
    await renderer.compileAsync(world, camera);
    renderer.setScissor(0, 0, 1, 1);
    renderer.setScissorTest(true);
    renderer.render(world, camera);
    renderer.setScissorTest(false);
    renderer.clear();
  }

  resize();
  window.addEventListener("resize", resize);

  return {
    draw,
    warm,
    dispose() {
      window.removeEventListener("resize", resize);
      renderer.dispose();
    },
  };
}

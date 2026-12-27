import { clamp } from "@/stage/ease";
import { signals } from "@/stage/signals";

export interface Scene {
  name: string;
  element: HTMLElement;
  /** The box the burger should sit in, when this scene has one. */
  anchor: HTMLElement | null;
  /** 0 when the scene's top edge touches the bottom of the window, 1 when it reaches the top. */
  enter: number;
  /** How much of a pinned scene has been scrolled through. */
  progress: number;
  /** The one progress a pinned scene holds for people who asked for less motion. */
  still: number | null;
}

export interface Frame {
  now: number;
  dt: number;
  scenes: readonly Scene[];
  /** Seconds since the photo in the hero split. Negative while it is still whole. */
  sinceOpen: number;
  still: boolean;
}

/** The photo stays whole at least this long after the page starts loading, in ms. */
const PHOTO_FOR = 1000;

/** And no longer than this, even if the 3D burger is not ready. */
const PHOTO_LIMIT = 3200;

interface Tracked extends Scene {
  /** The elements inside it whose styles use `--in`, `--p` or `--out`. */
  driven: HTMLElement[];
  /** The numbers last handed to CSS. */
  written: string;
}

/**
 * One clock for the page. Every frame it measures the scenes, hands their progress to CSS as `--in`,
 * `--p` and `--out` on the elements marked `data-driven`, and calls whoever listens. It stops when no
 * scene is on screen and the listener has nothing left to draw.
 */
export function direct(root: HTMLElement) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const scenes: Tracked[] = Array.from(
    root.querySelectorAll<HTMLElement>("[data-scene]"),
    (element) => ({
      name: element.dataset.scene ?? "",
      element,
      anchor: element.querySelector<HTMLElement>("[data-anchor]"),
      enter: 0,
      progress: 0,
      still: element.dataset.pinned ? Number(element.dataset.pinned) : null,
      driven: Array.from(element.querySelectorAll<HTMLElement>("[data-driven]")),
      written: "",
    }),
  );

  const visible = new Set<Element>();
  let listener: ((frame: Frame) => boolean) | null = null;
  let request = 0;
  let last = performance.now();
  let openedAt = Infinity;
  let ready = false;

  /** Reads every box before writing any style. Taking turns would lay the page out once per scene. */
  function measure() {
    const height = window.innerHeight;
    const boxes = scenes.map(({ element }) => element.getBoundingClientRect());

    for (const [i, scene] of scenes.entries()) {
      const box = boxes[i];
      const travel = box.height - height;
      const enter = clamp(1 - box.top / height);
      const progress = travel > 40 ? clamp(-box.top / travel) : clamp(-box.top / box.height);
      scene.enter = reduced.matches ? Math.round(enter) : enter;
      scene.progress = reduced.matches ? (scene.still ?? progress) : progress;

      if (!visible.has(scene.element)) {
        continue;
      }

      const leave = clamp(1 - box.bottom / height);
      const numbers = [scene.enter, scene.progress, leave].map((n) => n.toFixed(4));

      if (scene.written === numbers.join()) {
        continue;
      }

      for (const { style } of scene.driven) {
        style.setProperty("--in", numbers[0]);
        style.setProperty("--p", numbers[1]);
        style.setProperty("--out", numbers[2]);
      }

      scene.written = numbers.join();
    }
  }

  function open(now: number) {
    openedAt = reduced.matches || window.scrollY > 200 ? now - 10_000 : now;
    root.dataset.open = "";
  }

  function tick(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    measure();

    if (openedAt === Infinity && ((ready && now > PHOTO_FOR) || now > PHOTO_LIMIT)) {
      open(now);
    }

    const drawing = listener?.({
      now,
      dt,
      scenes,
      sinceOpen: openedAt === Infinity ? -1 : (now - openedAt) / 1000,
      still: reduced.matches,
    });

    request = visible.size > 0 || drawing ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (!request) {
      last = performance.now();
      request = requestAnimationFrame(tick);
    }
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        visible.add(entry.target);
      } else {
        visible.delete(entry.target);
      }
    }

    wake();
  });

  for (const { element } of scenes) {
    observer.observe(element);
  }

  function point(event: PointerEvent) {
    signals.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    signals.pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  }

  window.addEventListener("pointermove", point, { passive: true });

  return {
    /** The 3D burger is drawn and can take over from the still picture. */
    join(onFrame: (frame: Frame) => boolean) {
      listener = onFrame;
      ready = true;
      wake();
    },
    stop() {
      cancelAnimationFrame(request);
      observer.disconnect();
      window.removeEventListener("pointermove", point);
    },
  };
}

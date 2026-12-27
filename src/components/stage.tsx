"use client";

import { direct } from "@/stage/director";
import { breathe } from "@/stage/ease";
import { useEffect, useRef } from "react";

/** The canvas the burger lives on. It lies over the whole page and never takes a click. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const director = direct(root);
    let gone = false;
    let dispose = () => {};

    async function load(element: HTMLCanvasElement) {
      // The words come first. The photo is on screen for a second anyway.
      await new Promise(requestAnimationFrame);
      await breathe();

      const [{ createStage }] = await Promise.all([import("@/stage/stage"), document.fonts.ready]);

      if (gone) {
        return;
      }

      const stage = await createStage(
        element,
        getComputedStyle(root).getPropertyValue("--font-archivo"),
      );

      if (gone) {
        stage.dispose();

        return;
      }

      dispose = stage.dispose;
      await stage.warm();

      if (!gone) {
        root.dataset.live = "";
        director.join(stage.draw);
      }
    }

    if (canvas.current) {
      // Without WebGL the page keeps its still picture of the burger and everything else works.
      load(canvas.current).catch((error: Error) => {
        root.dataset.flat = "";
        console.warn("No 3D burger:", error.message);
      });
    }

    return () => {
      gone = true;
      director.stop();
      dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-10 h-lvh w-full"
    />
  );
}

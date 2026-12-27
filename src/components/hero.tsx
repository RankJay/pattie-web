import { Install } from "@/components/install";
import { Listen } from "@/components/listen";
import { Spinner } from "@/components/spinner";
import Image from "next/image";

function PhotoHalf({ side }: { side: "left" | "right" }) {
  return (
    <div data-driven className={`photo-half photo-${side}`}>
      <div className="photo-frame">
        <div className={`absolute inset-y-0 w-[200%] ${side === "left" ? "left-0" : "right-0"}`}>
          <Image
            src="/stage/microphone.webp"
            alt=""
            fill
            preload
            sizes="320px"
            className="object-cover"
          />
        </div>
      </div>
      <div className="photo-line" />
    </div>
  );
}

/** Opens like every reel: an ordinary photo of a microphone, and a burger inside. */
export function Hero() {
  return (
    <section
      id="top"
      data-scene="hero"
      className="hero grain bg-paper relative flex min-h-svh flex-col overflow-clip pb-6 lg:min-h-160 lg:pb-9 xl:h-svh"
    >
      <h1 className="relative pt-22 text-center lg:pt-24">
        <span className="text-ink-soft mx-auto block max-w-[22ch] text-xl leading-tight font-medium sm:max-w-none sm:text-2xl">
          Your AI agent doesn't need a better voice. It needs a
        </span>{" "}
        <span className="display mt-1 block leading-[0.86]" style={{ fontSize: "var(--word)" }}>
          Pattie
        </span>
      </h1>
      <div
        className="relative mx-auto mt-1 shrink-0 lg:-mt-[1svh]"
        style={{ width: "var(--burger)", height: "calc(var(--burger) * 0.98)" }}
      >
        <div
          className="absolute inset-y-[4%] left-1/2 aspect-[1.32/2.1] -translate-x-1/2"
          aria-hidden="true"
        >
          <svg
            className="photo-threads"
            viewBox="-100 -100 200 200"
            preserveAspectRatio="none"
            stroke="var(--color-ink)"
          >
            <path
              d="M0 0L-100-99M0 0L-100 99M0 0L100-99M0 0L100 99M-100 0H100"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <PhotoHalf side="left" />
          <PhotoHalf side="right" />
        </div>
        <Image
          src="/stage/burger.webp"
          alt="A burger whose patty has the bars of a sound meter on it: the Pattie logo, made real."
          fill
          loading="eager"
          sizes="34rem"
          className="hero-still object-contain"
        />
        <Spinner />
      </div>
      <div className="container-x relative mt-5 grid max-w-none! gap-6 lg:grid-cols-[19rem_18rem] lg:items-end lg:justify-between xl:absolute xl:inset-x-0 xl:bottom-9 xl:mt-0">
        <div className="flex flex-col items-start gap-4">
          <p className="text-lg leading-snug font-medium">
            Pattie lets any app create its own microphone or speaker in a few lines of code. Zoom
            and Teams list it like real hardware.
          </p>
          <div className="flex items-center gap-4">
            <Listen />
            <p className="text-ink-soft max-w-36 text-[13px] leading-tight">
              Recorded through a microphone that doesn't exist.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Install />
          <p className="text-ink-soft text-[13px]">
            Open source. Works on Linux today, Windows is coming soon.
          </p>
        </div>
      </div>
    </section>
  );
}

import { OutLink } from "@/components/links";
import { frameworks } from "@/lib/constants";

export function Toppings() {
  return (
    <section
      id="frameworks"
      data-scene="toppings"
      data-pinned="0.6"
      className="grain bg-tomato text-cream scene-tall-320 relative"
    >
      <div data-driven className="layer-above leaves">
        <div
          data-anchor
          data-driven
          className="steps-aside absolute max-lg:top-20 max-lg:left-[4vw] max-lg:h-[calc(100svh-30rem)] max-lg:w-[58vw] lg:top-[12svh] lg:h-[80svh] lg:w-[34vw]"
        />
        {frameworks.map(({ name, layer }, i) => (
          <p
            key={name}
            data-layer={layer}
            aria-hidden="true"
            data-driven
            className="topping short:text-xs absolute top-0 left-0 flex items-center gap-2 text-[clamp(0.95rem,1.7vw,1.6rem)] font-bold whitespace-nowrap"
            style={{ "--i": i }}
          >
            <span className="bg-cream h-0.5 w-[clamp(0.75rem,3vw,3rem)]" />
            {name}
          </p>
        ))}
        <div className="container-x relative flex h-full flex-col max-lg:justify-end max-lg:pb-8 lg:justify-center">
          <h2 className="big relative max-w-[9ch]">
            <span data-driven className="before-keep block">
              You already picked a framework.
            </span>{" "}
            <span
              data-driven
              className="keep absolute bottom-0 left-0 block origin-bottom-left text-[1.7em] whitespace-nowrap"
            >
              Keep it.
            </span>
          </h2>
          <p className="mt-6 max-w-sm text-lg leading-snug font-medium">
            Pattie sits in the middle and gives your agent a microphone and speaker that meeting
            apps can see.
          </p>
          <ul className="mt-5 flex max-w-md flex-wrap gap-2" aria-label="Integrations">
            {frameworks.map(({ name, href }) => (
              <li key={name}>
                <OutLink
                  href={href}
                  className="border-cream/60 hover:bg-cream hover:text-ink block rounded-full border-2 px-3.5 py-1.5 text-sm font-bold transition-colors"
                >
                  {name}
                </OutLink>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm">All five install from the repo for now.</p>
        </div>
      </div>
    </section>
  );
}

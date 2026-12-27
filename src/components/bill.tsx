import { OutLink } from "@/components/links";
import { links } from "@/lib/constants";

const items = [
  { what: "Delay added, speaker", price: "~18 ms" },
  { what: "Delay added, mic", price: "~40 ms" },
  { what: "CPU, per stream", price: "<0.2% of a core" },
  { what: "Zoom test call", price: "0 dropouts" },
  { what: "One hour of streaming", price: "no drift" },
  { what: "32 apps, 32 devices", price: "all fine" },
];

const delays = [
  { who: "Pattie speaker", ms: 18, ours: true },
  { who: "Pattie mic", ms: 40, ours: true },
  { who: "VB-CABLE", ms: 109, ours: false },
];

const sides = [
  { what: "Linux", note: "Works today, through PipeWire. No driver.", href: links.readme },
  {
    what: "Windows 11",
    note: "Runs in our test VM. The driver for everyone else is coming soon.",
    href: links.method,
  },
  { what: "macOS", note: "Not yet.", href: links.issues },
];

function Receipt() {
  return (
    <div className="mx-auto w-full max-w-md -rotate-2 drop-shadow-[0_18px_30px_rgb(42_24_16/0.28)]">
      <div className="receipt bg-white px-7 pt-12 pb-14 font-mono text-[13px] sm:px-9 sm:text-sm">
        <p className="display text-center font-sans text-4xl">pattie</p>
        <p className="mt-2 text-center">Order 0.3.1 · table for one app</p>
        <dl className="border-ink/50 mt-6 border-y-2 border-dashed py-4">
          {items.map(({ what, price }) => (
            <div key={what} className="flex items-baseline gap-2 py-1.5">
              <dt>{what}</dt>
              <span className="leader" />
              <dd className="font-bold">{price}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 flex items-baseline justify-between text-base font-bold">
          <span>Total</span>
          <span>Free, Apache 2.0</span>
        </p>
        <p className="text-ink-soft mt-5 text-xs leading-relaxed">
          Measured in a VMware Windows 11 guest.{" "}
          <OutLink href={links.method} className="text-ink underline underline-offset-3">
            How we measured
          </OutLink>
        </p>
      </div>
    </div>
  );
}

export function Bill() {
  return (
    <section id="bill" className="grain bg-paper relative scroll-mt-10 py-24 lg:py-32">
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Receipt />
        <div>
          <h2 className="big">Lighter than a cable.</h2>
          <p className="mt-6 max-w-lg text-lg leading-snug font-medium">
            Apps usually tell people to install a virtual audio cable. Here is the delay each one
            adds on the same machine.
          </p>
          <ul className="mt-8 grid gap-3">
            {delays.map(({ who, ms, ours }) => (
              <li
                key={who}
                className="grid grid-cols-[1fr_auto] items-center gap-x-4 sm:grid-cols-[8.5rem_1fr]"
              >
                <span className="font-bold">{who}</span>
                <span className="flex items-center gap-3 max-sm:col-span-2">
                  <span
                    className={`block h-9 rounded-full ${ours ? "bg-tomato" : "bg-ink-soft"}`}
                    style={{ width: `${(ms / 109) * 76}%` }}
                  />
                  <span className="font-mono text-sm font-bold whitespace-nowrap">~{ms} ms</span>
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-12">
            {sides.map(({ what, note, href }) => (
              <div key={what} className="border-ink/20 flex gap-6 border-t-2 py-4">
                <dt className="w-28 shrink-0 font-bold">
                  <OutLink href={href} className="underline-offset-4 hover:underline">
                    {what}
                  </OutLink>
                </dt>
                <dd>{note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

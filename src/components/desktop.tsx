const hues = ["#fff1d6", "#e9a64e", "#f2a7a0", "#bfd47f", "#f6d084", "#9cc3d9"];

const pictures = {
  call: [0, 1, 2, 3].map((i) => (
    <g key={i} transform={`translate(${i % 2 ? 84 : 26} ${i < 2 ? 20 : 54})`}>
      <rect width="50" height="29" rx="4" fill="var(--mark)" />
      <circle cx="25" cy="11" r="5" fill="var(--body)" />
      <path d="M15 26a10 9 0 0 1 20 0z" fill="var(--body)" />
    </g>
  )),
  record: (
    <>
      <circle cx="80" cy="51" r="27" fill="var(--mark)" />
      <circle cx="80" cy="51" r="17" fill="var(--red)" />
    </>
  ),
  stream: (
    <>
      <rect x="28" y="20" width="104" height="62" rx="8" fill="var(--mark)" />
      <path d="M69 35v32l28-16z" fill="var(--body)" />
    </>
  ),
  chat: (
    <>
      <rect x="20" y="22" width="82" height="16" rx="8" fill="var(--mark)" />
      <rect x="66" y="44" width="74" height="16" rx="8" fill="var(--red)" />
      <rect x="20" y="66" width="66" height="16" rx="8" fill="var(--mark)" />
    </>
  ),
  game: (
    <>
      <rect x="28" y="24" width="104" height="56" rx="25" fill="var(--mark)" />
      <path d="M49 40h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="var(--body)" />
      <circle cx="98" cy="58" r="5.5" fill="var(--body)" />
      <circle cx="113" cy="46" r="5.5" fill="var(--red)" />
    </>
  ),
  notes: (
    <path
      d="M24 28h112M24 43h96M24 58h108M24 73h62"
      stroke="var(--mark)"
      strokeWidth="7"
      strokeLinecap="round"
    />
  ),
  mix: (
    <>
      <path
        d="M24 29h112M24 51h112M24 73h112"
        stroke="var(--mark)"
        strokeWidth="15"
        strokeLinecap="round"
      />
      <path d="M26 29h58M66 73h50" stroke="var(--body)" strokeWidth="9" strokeLinecap="round" />
      <path d="M50 51h68" stroke="var(--red)" strokeWidth="9" strokeLinecap="round" />
    </>
  ),
};

type Kind = keyof typeof pictures;

const kinds: Kind[] = [
  "call",
  "chat",
  "record",
  "stream",
  "mix",
  "game",
  "notes",
  "stream",
  "call",
  "chat",
  "record",
  "game",
  "mix",
  "notes",
];

const meter = [24, 48, 36, 60, 40, 56, 32, 52, 32, 16];

const COLUMNS = 5;

/** Seats around the middle one, which is the burger's. `at` is when the light reaches a seat. */
const seats = kinds.map((kind, i) => {
  const cell = i < 7 ? i : i + 1;
  const x = (cell % COLUMNS) - 2;
  const y = Math.floor(cell / COLUMNS) - 1;
  const angle = (Math.atan2(x * 1.25, -y) * 180) / Math.PI;
  const turned = (angle + 70 + 360) % 360;

  return {
    kind,
    cell,
    hue: hues[(i * 5 + Math.floor(i / 3)) % hues.length],
    at: turned / 400 / 1.15,
  };
});

function AppWindow({ kind, hue, at }: { kind: Kind; hue: string; at: number }) {
  return (
    <div data-driven className="app-window" style={{ "--hue": hue, "--at": at.toFixed(3) }}>
      <svg viewBox="0 0 160 120" className="block w-full">
        <rect width="160" height="120" rx="11" fill="var(--body)" />
        <circle cx="12" cy="11" r="3" fill="var(--red)" />
        <circle cx="22" cy="11" r="3" fill="var(--mark)" />
        <circle cx="32" cy="11" r="3" fill="var(--mark)" />
        {pictures[kind]}
        {meter.map((height, i) => (
          <rect
            // oxlint-disable-next-line react/no-array-index-key -- the logo's bars, in order
            key={i}
            x={34 + i * 9.6}
            y={101 - height / 7}
            width="4.8"
            height={(height / 7) * 2}
            rx="2.4"
            fill="var(--mark)"
          />
        ))}
      </svg>
    </div>
  );
}

const uses = [
  { who: "Voice agents", what: "Join the meeting and talk back", call: "mic.playout()" },
  { who: "Soundboards", what: "One named mic, no cable to install", call: '.name("Soundboard")' },
  { who: "Audio routers", what: "Read what an app plays, send it anywhere", call: "Kind::Speaker" },
  {
    who: "Live relays",
    what: "Phone calls and capture cards, kept in time",
    call: "mic.live_writer()",
  },
  {
    who: "Voice app tests",
    what: "The same recording into the mic, every run",
    call: "mic.write(take)",
  },
];

export function Desktop() {
  return (
    <>
      <section
        data-scene="desktop"
        data-pinned="1"
        className="bg-desk text-cream scene-tall-300 relative"
      >
        <div className="sticky top-0 flex h-svh flex-col items-center justify-center gap-[4svh] overflow-clip pt-16">
          <div data-driven className="sweep absolute top-1/2 left-1/2 size-[170vmax]" />
          <h2 className="relative px-5 text-center">
            <span className="block text-xl font-medium sm:text-2xl">Not only one call.</span>
            <span className="big mt-1 block">The entire desktop.</span>
          </h2>
          <div
            className="relative grid w-[min(94vw,108svh)] grid-cols-5 gap-[2.2%] max-sm:w-[150vw]"
            aria-hidden="true"
          >
            {seats.slice(0, 7).map((seat) => (
              <AppWindow key={seat.cell} {...seat} />
            ))}
            <div className="relative [--coaster:92%]">
              <div className="room grain bg-tomato w-[104%]!" />
              <div data-anchor className="absolute inset-[4%]" />
            </div>
            {seats.slice(7).map((seat) => (
              <AppWindow key={seat.cell} {...seat} />
            ))}
          </div>
          <p className="relative max-w-md px-5 text-center text-lg leading-snug font-medium text-balance">
            Any app that lets you pick a microphone can pick yours.
          </p>
        </div>
      </section>
      <section className="bg-desk text-cream relative py-20 lg:py-28">
        <div className="container-x">
          <h2 className="big">Who orders one</h2>
          <ul className="mt-8 lg:mt-12">
            {uses.map(({ who, what, call }) => (
              <li
                key={who}
                className="border-desk-light flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t-2 py-5 lg:py-6"
              >
                <h3 className="display w-full text-2xl lg:w-md lg:text-[2.5rem]">{who}</h3>
                <p className="text-lg">{what}</p>
                <span className="leader max-lg:hidden" />
                <code className="text-cheese font-mono text-sm lg:text-base">{call}</code>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

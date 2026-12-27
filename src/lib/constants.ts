export const siteConfig = {
  name: "Pattie",
  shortName: "Pattie",
  tagline: "Your AI agent needs a Pattie",
  description:
    "Pattie lets any app create its own microphone or speaker in a few lines of Rust, Python or Node.js. Other apps list it like real hardware. Open source.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_US",
} as const;

const github = "https://github.com/RankJay/pattie";

const inRepo = (path: string) => `${github}/tree/main/${path}`;

export const links = {
  github,
  readme: `${github}#readme`,
  method: `${github}#where-it-stands`,
  issues: `${github}/issues`,
  contributing: `${github}/blob/main/CONTRIBUTING.md`,
  license: `${github}/blob/main/LICENSE`,
  teamsAgent: inRepo("examples/teams-agent"),
  python: inRepo("bindings/python"),
  node: inRepo("bindings/javascript"),
} as const;

export const navLinks = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Frameworks", href: "#frameworks" },
  { label: "The bill", href: "#bill" },
] as const;

/** Top to bottom in the burger. `layer` is the topping's place in the stack, see stage/poses.ts. */
export const frameworks = [
  { name: "Pipecat", layer: 6, href: inRepo("integrations/pipecat") },
  { name: "LiveKit", layer: 5, href: inRepo("integrations/livekit") },
  { name: "ElevenLabs", layer: 4, href: inRepo("integrations/elevenlabs") },
  { name: "OpenAI Agents", layer: 3, href: inRepo("integrations/openai-agents") },
  { name: "Pydantic AI", layer: 2, href: inRepo("integrations/pydantic-ai") },
] as const;

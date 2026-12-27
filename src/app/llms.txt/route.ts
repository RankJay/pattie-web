import { frameworks, links, siteConfig } from "@/lib/constants";

const body = `# ${siteConfig.name}

> ${siteConfig.description}

Pattie lets an app create named virtual microphones and speakers (Devices) from code. Other apps list a Device as ordinary audio hardware. Dropping the Device, closing the app or crashing removes it.

## Install (0.3.1)
- Rust: cargo add pattie
- Python 3.14+: pip install pattie
- Node.js 22.12+ and Electron: npm install @pattie/pattie

## Rust
let mic = Device::builder()
    .name("Agent Mic")
    .kind(Kind::Microphone)
    .format(48_000, 1)
    .create()?;
let mut tx = mic.writer()?;
tx.write(&samples)?;

## What an agent can do with it
- Speak into a call through a microphone the meeting app can pick, and hear the call through a speaker.
- Stop a reply mid-word: Playout.interrupt() returns which reply was cut and how many milliseconds of it were heard.

## Framework integrations (install from the repository for now)
${frameworks.map(({ name, href }) => `- ${name}: ${href}`).join("\n")}

## Platforms
- Linux: works today through PipeWire. No driver.
- Windows 11: works in a test VM. The driver does not load on an ordinary PC yet; it is coming soon.
- macOS: not supported.

## Measured in a VMware Windows 11 guest
- Added latency: about 18 ms on the speaker and 40 ms on the mic, against about 109 ms for VB-CABLE on the same VM.
- Zoom test call: 0 dropouts. One hour of streaming: no drift. CPU per stream: under 0.2% of one core.
- 32 Devices from 32 apps at once.

## Limits
- 32 Devices at once, at 44.1, 48 or 96 kHz, 1 to 8 channels.
- No loopback devices, no volume or mute, no C or Swift.

## Links
- README: ${links.readme}
- Python: ${links.python}
- Node.js: ${links.node}
- An agent in a Teams meeting: ${links.teamsAgent}
- License: Apache 2.0, ${links.license}
`;

export function GET() {
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}

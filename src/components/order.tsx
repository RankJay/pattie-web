import { CopyButton } from "@/components/copy-button";
import { OutLink } from "@/components/links";
import { links } from "@/lib/constants";
import Link from "next/link";

const prompt = `Read ${links.readme} and the README for this project's language. Then add a virtual microphone named "Agent Mic" to this app with the pattie package, and write a 440 Hz test tone to it. It runs on Linux today; the Windows driver isn't out yet.`;

export function Order() {
  return (
    <section data-scene="order" className="grain bg-tomato text-cream relative overflow-clip">
      <div className="container-x relative grid gap-10 py-24 lg:min-h-svh lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="relative z-20">
          <h2 className="big">Give your agent a Pattie.</h2>
          <p className="mt-6 max-w-md text-lg leading-snug font-medium">
            Paste this into your coding agent and let it make the first one.
          </p>
          <div className="bg-ink mt-8 max-w-xl rounded-3xl p-6">
            <p className="font-mono text-sm leading-relaxed wrap-anywhere">{prompt}</p>
            <CopyButton value={prompt} className="button bg-cheese text-ink mt-5" />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <OutLink href={links.github} className="button bg-cream text-ink">
              Star it on GitHub
            </OutLink>
            <OutLink href={links.teamsAgent} className="button border-cream border-2">
              See the Teams agent
            </OutLink>
          </div>
        </div>
        <div data-anchor className="h-[70vw] w-full lg:h-[70svh]" />
      </div>
    </section>
  );
}

const footerLinks = [
  { label: "GitHub", href: links.github },
  { label: "Python", href: links.python },
  { label: "Node.js", href: links.node },
  { label: "Contributing", href: links.contributing },
  { label: "License", href: links.license },
];

export function Footer() {
  return (
    <footer className="bg-ink text-cream relative z-20 py-12">
      <div className="container-x flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="display text-4xl">pattie</p>
          <p className="mt-2 text-sm">Virtual microphones and speakers for your app.</p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold">
          {footerLinks.map(({ label, href }) => (
            <li key={label}>
              <OutLink href={href} className="hover:text-cheese inline-block py-2">
                {label}
              </OutLink>
            </li>
          ))}
          <li>
            <Link href="/llms.txt" prefetch={false} className="hover:text-cheese inline-block py-2">
              llms.txt
            </Link>
          </li>
        </ul>
        <p className="w-full text-xs opacity-75">
          Not affiliated with VB-Audio, Zoom, Microsoft or the frameworks named here. The voices on
          this page are synthetic.
        </p>
      </div>
    </footer>
  );
}

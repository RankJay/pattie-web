import { OutLink } from "@/components/links";
import { links, navLinks } from "@/lib/constants";
import Image from "next/image";

export function Nav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-center px-3 pt-3 sm:pt-4">
      <div className="text-ink pointer-events-auto flex items-center gap-1 rounded-full bg-white p-1.5 shadow-[0_6px_24px_rgb(42_24_16/0.22)]">
        <a
          href="#top"
          className="flex items-center gap-2 rounded-full py-1 pr-3 pl-2"
          aria-label="Pattie, back to the top"
        >
          <Image src="/pattie-logo.svg" alt="" width={32} height={32} className="size-8" />
          <span className="display text-lg">pattie</span>
        </a>
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="hover:bg-paper block rounded-full px-3.5 py-2.5 text-sm font-medium transition-colors"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <OutLink
          href={links.github}
          className="bg-ink text-cream hover:bg-tomato rounded-full px-4 py-2.5 text-sm font-bold transition-colors"
        >
          GitHub
        </OutLink>
      </div>
    </header>
  );
}

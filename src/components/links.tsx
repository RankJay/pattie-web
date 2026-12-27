import type { ComponentProps } from "react";

interface OutLinkProps extends ComponentProps<"a"> {
  href: string;
}

/** A link that leaves the site. */
export function OutLink({ href, children, ...props }: OutLinkProps) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}

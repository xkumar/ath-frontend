"use client";

import NextLink, { useLinkStatus } from "next/link";
import { useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";

/**
 * The website's internal link. A page has dozens of links, so none is fetched ahead just for being on screen: the page is
 * prepared as soon as the pointer, a finger or the keyboard reaches the link. If the page is still not there when it is
 * followed, a gold bar runs across the top of the screen.
 */
export default function Link({ children, onMouseEnter, onTouchStart, onFocus, ...props }: Omit<ComponentProps<typeof NextLink>, "prefetch">) {
  const [wanted, setWanted] = useState(false);
  return (
    <NextLink
      {...props}
      prefetch={wanted ? true : false}
      onMouseEnter={(e) => {
        setWanted(true);
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        setWanted(true);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        setWanted(true);
        onFocus?.(e);
      }}
    >
      {children}
      <Progress />
    </NextLink>
  );
}

/** Nothing until its link is followed; then the bar, outside the link so it cannot change the link's layout. */
function Progress() {
  const { pending } = useLinkStatus();
  return pending ? createPortal(<span className="nav-bar" role="progressbar" aria-label="Loading the page" />, document.body) : null;
}

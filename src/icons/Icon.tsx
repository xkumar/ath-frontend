"use client";

import { createContext, useContext, type ReactNode, type SVGProps } from "react";
import { ICONS, type IconDef } from "@/icons/registry.generated";

const Managed = createContext<Record<string, IconDef>>({});

/** Gives every <Icon> the icons managed in the admin; the built-in drawings (registry.generated.ts) fill in for any that are missing. */
export function IconProvider({ icons, children }: { icons: Record<string, IconDef>; children: ReactNode }) {
  return <Managed.Provider value={icons}>{children}</Managed.Provider>;
}

/**
 * One icon of the site, by name: <Icon name="trip-altitude" />. The drawings are managed in the admin (Website > Icons) and
 * also kept as files in src/icons/svg (see tools/build_icons.py); a page never carries its own copy.
 * Size, stroke and colour come from the page's CSS.
 */
export function Icon({ name, ...props }: { name: string } & Omit<SVGProps<SVGSVGElement>, "name" | "viewBox" | "children" | "dangerouslySetInnerHTML">) {
  const d = useContext(Managed)[name] ?? ICONS[name];
  if (!d) {
    if (process.env.NODE_ENV !== "production") console.warn(`Unknown icon "${name}". Add it in the admin (Website > Icons) or as src/icons/svg/<set>/<name>.svg and run tools/build_icons.py.`);
    return null;
  }
  return <svg viewBox={d.viewBox} aria-hidden="true" {...props} dangerouslySetInnerHTML={{ __html: d.body }} />;
}

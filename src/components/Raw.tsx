import type { CSSProperties, ElementType, ReactNode } from "react";
import { lazify, optimizeImages } from "@/lib/lazy";

/**
 * Renders a piece of HTML that is still built as a string (see lib/tripHtml.ts) as one real element,
 * so it sits in the React tree like any component and keeps its place in the CSS ("section > ...").
 * Sections are moved to real components one at a time; until then they go through this.
 */
const ENTITIES: Record<string, string> = { "&quot;": '"', "&amp;": "&", "&lt;": "<", "&gt;": ">", "&#39;": "'", "&apos;": "'" };
const decode = (v: string) => v.replace(/&(quot|amp|lt|gt|#39|apos);/g, (m) => ENTITIES[m]);

const RENAME: Record<string, string> = { class: "className", for: "htmlFor", tabindex: "tabIndex", colspan: "colSpan", rowspan: "rowSpan", viewbox: "viewBox" };

function styleObject(css: string): CSSProperties {
  const out: Record<string, string> = {};
  for (const part of css.split(";")) {
    const i = part.indexOf(":");
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    out[k.startsWith("--") ? k : k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = part.slice(i + 1).trim();
  }
  return out as CSSProperties;
}

const ROOT = /^\s*<([a-zA-Z][\w-]*)((?:\s+[^\s>=]+(?:="[^"]*")?)*)\s*>([\s\S]*)<\/\1>\s*$/;

export function Raw({ html: source }: { html: string }): ReactNode {
  if (!source || !source.trim()) return null;
  const html = lazify(optimizeImages(source));
  const m = ROOT.exec(html);
  if (!m) {
    // more than one element in a row: keep them together without adding a box
    return <div style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
  }
  const [, tag, attrString, inner] = m;
  if (tag === "script") return <div style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
  const props: Record<string, unknown> = { suppressHydrationWarning: true };
  for (const a of attrString.matchAll(/([^\s>=]+)(?:="([^"]*)")?/g)) {
    const name = a[1];
    const value = a[2] === undefined ? true : decode(a[2]);
    if (/^on[a-z]+$/i.test(name)) continue; // inline handlers are not valid props here; scripts attach their own
    if (name === "style" && typeof value === "string") props.style = styleObject(value);
    else props[RENAME[name.toLowerCase()] ?? name] = value;
  }
  const El = tag as ElementType;
  if (["br", "hr", "img", "input"].includes(tag)) return <El {...props} />;
  return <El {...props} dangerouslySetInnerHTML={{ __html: inner }} />;
}

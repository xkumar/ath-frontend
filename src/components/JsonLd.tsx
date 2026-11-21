/** One <script type="application/ld+json"> for a structured-data graph (see lib/schema.ts). Nothing renders when the graph is empty or switched off. */
export function JsonLd({ data }: { data: object | null }) {
  if (!data) return null;
  // "<" is escaped so nothing in the text can close the script tag
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

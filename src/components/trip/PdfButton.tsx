"use client";

import { useState } from "react";
import { Icon } from "@/icons/Icon";

/** "Download PDF": a button (no visible address) that fetches the PDF, shows a spinner while it is made, then saves the file. */
export function PdfButton({ slug }: { slug: string }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function download() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const res = await fetch(`/api/trips/${slug}/pdf/`);
      if (!res.ok) throw new Error(String(res.status));
      const name = /filename="?([^";]+)"?/i.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? `${slug}.pdf`;
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="tp-btn line tp-pdf" onClick={download} aria-busy={busy} disabled={busy}>
        {busy ? <span className="tp-pdf-spin" aria-hidden="true" /> : <Icon name="ui-download" />}
        {busy ? "Preparing PDF..." : "Download PDF"}
      </button>
      {failed ? (
        <p className="tp-pdf-err" role="alert">
          The PDF could not be downloaded. Please try again.
        </p>
      ) : null}
    </>
  );
}
